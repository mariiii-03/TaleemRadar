import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Category, ProfileId, ScanCategory, ScanItem, ScanResponse } from "@/data/mockOpportunities";

const CACHE_FILE = path.join(process.cwd(), ".cache", "scan-cache.json");
const TTL_MS = 60 * 60 * 1000;

type Link = { url: string; title?: string | null; description?: string | null };
type SearchResponse = { credits_consumed?: number; result?: { links?: Link[] } };
type ScrapeResponse = { result?: { markdown_content?: string | null } };
type Cache = Record<string, { savedAt: number; items: ScanItem[] }>;

const AUDIENCE: Record<ProfileId, string> = {
  fsc: "FSc Pre-Engineering students",
  cs: "BSCS undergraduates",
};

const TOPIC: Record<ScanCategory, string> = {
  all: "Admissions, scholarships, internships and hackathons",
  admissions: "University admissions",
  scholarships: "Scholarships",
  internships: "Internships",
  hackathons: "Hackathons",
};

export async function POST(request: Request) {
  const { profileKey, category } = (await request.json().catch(() => null)) ?? {};
  if (!isKey(AUDIENCE, profileKey) || !isKey(TOPIC, category)) {
    return Response.json(
      { error: "Expected { profileKey: 'fsc' | 'cs', category: 'all' | 'admissions' | 'scholarships' | 'internships' | 'hackathons' }" },
      { status: 400 },
    );
  }

  const cacheKey = `${profileKey}:${category}`;
  const hit = (await readCache())[cacheKey];
  if (hit && Date.now() - hit.savedAt < TTL_MS) {
    return Response.json({ items: hit.items, cached: true, creditsConsumed: 0 } satisfies ScanResponse);
  }
  if (!process.env.OLOSTEP_API_KEY) {
    return Response.json({ error: "OLOSTEP_API_KEY is not set" }, { status: 500 });
  }

  try {
    const query = `${TOPIC[category]} in Pakistan for ${AUDIENCE[profileKey]} with upcoming deadlines`;
    const data = await olostep<SearchResponse>("searches", { query, limit: 4 });
    const links = (data.result?.links ?? []).filter((l) => isWebUrl(l?.url));

    // Short snippets rarely carry deadlines or document lists, so read up to 2 of those pages in full.
    const thin = links.filter((l) => (l.description ?? "").length < 180).slice(0, 2);
    const pages = new Map(
      await Promise.all(
        thin.map(async (l) => {
          const page = await olostep<ScrapeResponse>("scrapes", { url_to_scrape: l.url, formats: ["markdown"] }).catch(() => null);
          return [l.url, page?.result?.markdown_content ?? ""] as const;
        }),
      ),
    );

    const items = links
      .map((l) => toItem(l, pages.get(l.url) ?? "", profileKey, category))
      .sort((a, b) => b.match - a.match);
    await saveCache(cacheKey, items);
    return Response.json({ items, cached: false, creditsConsumed: data.credits_consumed ?? null } satisfies ScanResponse);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Scan failed" }, { status: 502 });
  }
}

async function olostep<T>(endpoint: "searches" | "scrapes", body: object): Promise<T> {
  const res = await fetch(`https://api.olostep.com/v1/${endpoint}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OLOSTEP_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Olostep ${endpoint} failed with HTTP ${res.status}`);
  return res.json();
}

async function readCache(): Promise<Cache> {
  try {
    return JSON.parse(await readFile(CACHE_FILE, "utf8"));
  } catch {
    return {};
  }
}

async function saveCache(key: string, items: ScanItem[]) {
  try {
    const cache = await readCache();
    cache[key] = { savedAt: Date.now(), items };
    await mkdir(path.dirname(CACHE_FILE), { recursive: true });
    await writeFile(CACHE_FILE, JSON.stringify(cache, null, 2));
  } catch (err) {
    console.warn("Scan cache not saved:", err); // the scan result is still returned
  }
}

const isKey = <T extends object>(obj: T, key: unknown): key is keyof T =>
  typeof key === "string" && Object.hasOwn(obj, key);

// Only http(s) links are kept, since sourceUrl ends up in an <a href>.
const isWebUrl = (url: unknown): url is string =>
  typeof url === "string" && URL.canParse(url) && /^https?:$/.test(new URL(url).protocol);

function toItem(link: Link, markdown: string, profileKey: ProfileId, category: ScanCategory): ScanItem {
  const title = (link.title ?? "").replace(/\s+/g, " ").trim().slice(0, 140) || new URL(link.url).hostname;
  const text = `${title}\n${link.description ?? ""}\n${markdown}`;
  const kind = category === "all" ? guessCategory(title, text) : (category.slice(0, -1) as Category); // "internships" -> "internship"
  const docs = DOCS.filter(([, re]) => re.test(text)).map(([doc]) => doc);
  const eligibilityAt = text.search(/\beligib|who can apply/i);
  return {
    id: `live-${createHash("sha1").update(link.url).digest("hex").slice(0, 10)}`,
    title,
    category: kind,
    deadline: findDeadline(text),
    eligibility:
      clean(eligibilityAt < 0 ? (link.description ?? "") : text.slice(eligibilityAt, eligibilityAt + 220)) ||
      "See the source page for eligibility rules.",
    checklist: docs.length >= 2 ? docs : DEFAULT_DOCS[kind],
    sourceUrl: link.url,
    match: matchScore(text, profileKey),
  };
}

// Strips Markdown syntax, collapses whitespace and caps the length for a one-line card note.
function clean(s: string) {
  const t = s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*_>|`]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > 160 ? `${t.slice(0, 159)}…` : t;
}

const CATEGORY_HINTS: [Category, RegExp][] = [
  ["hackathon", /hackathon|coding (?:competition|challenge)/i],
  ["internship", /\binterns?(?:hips?)?\b/i],
  ["scholarship", /scholarship|fellowship|financial aid|\bgrants?\b/i],
  ["admission", /admission|enrol|entry test/i],
];

// The title is the strongest signal, then the rest of the page.
function guessCategory(title: string, text: string): Category {
  for (const t of [title, text]) {
    const hit = CATEGORY_HINTS.find(([, re]) => re.test(t));
    if (hit) return hit[0];
  }
  return "scholarship";
}

const PROFILE_HINTS: Record<ProfileId, RegExp[]> = {
  fsc: [/\bFSc\b|\bHSSC\b|intermediate/i, /pre-?engineering/i, /\bmatric(?:ulation)?\b/i, /undergraduate|\bBS\b/i, /entry test|admission test|\bECAT\b/i],
  cs: [/\bBSCS\b|computer science/i, /software|developer|programming/i, /undergraduate|university students?/i, /semester|\bCGPA\b/i, /\bAI\b|data science|machine learning/i],
};

// Rough fit from profile keywords on the page: 50 with none, +10 per hint, capped at 95.
const matchScore = (text: string, profileKey: ProfileId) =>
  Math.min(95, 50 + 10 * PROFILE_HINTS[profileKey].filter((re) => re.test(text)).length);

const DOCS: [string, RegExp][] = [
  ["CNIC or B-Form", /\bCNIC\b|\bB-?\s?Form\b/i],
  ["Matric certificate", /\bmatric(?:ulation)?\b/i],
  ["FSc / Intermediate result card", /\bFSc\b|\bHSSC\b|intermediate (?:result|marks|certificate)/i],
  ["Transcript", /transcript/i],
  ["CV or résumé", /\bCV\b|r[eé]sum[eé]/i],
  ["Passport-size photo", /passport[- ]size|photograph(?!y)/i],
  ["Domicile certificate", /domicile/i],
  ["Income certificate", /income certificate|proof of income|salary slip/i],
  ["Recommendation letter", /recommendation letter|letters? of recommendation|reference letter/i],
  ["Personal statement or essay", /statement of purpose|personal statement|essay/i],
  ["Entry test result", /entry test|admission test/i],
  ["Portfolio or GitHub link", /portfolio|github/i],
];

const DEFAULT_DOCS: Record<Category, string[]> = {
  admission: ["CNIC or B-Form", "Matric certificate", "FSc / Intermediate result card", "Passport-size photo"],
  scholarship: ["CNIC or B-Form", "Latest transcript or result card", "Income certificate"],
  internship: ["CV or résumé", "Transcript", "CNIC or B-Form"],
  hackathon: ["Team registration", "Student ID card"],
};

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// [pattern, year group, month group, day group]
const DATE_FORMATS: [RegExp, number, number, number][] = [
  [/(\d{4})-(\d{1,2})-(\d{1,2})/, 1, 2, 3], // 2027-01-15
  [/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/, 3, 2, 1], // 15/01/2027, day first as in Pakistan
  [/(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?([a-z]{3,9})\.?,?\s+(\d{4})/i, 3, 2, 1], // 15th January, 2027
  [/([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i, 3, 1, 2], // January 15, 2027
];

// Earliest valid date within 80 characters after a deadline phrase, as YYYY-MM-DD.
function findDeadline(text: string): string | null {
  for (const [near] of text.matchAll(/(?:deadline|last date|apply by|apply before|closing date|due date)[\s\S]{0,80}/gi)) {
    const dates = DATE_FORMATS.flatMap(([re, y, m, d]) => {
      const g = near.match(re);
      if (!g) return [];
      const month = /^\d+$/.test(g[m]) ? Number(g[m]) : MONTHS.indexOf(g[m].slice(0, 3).toLowerCase()) + 1;
      const date = new Date(Date.UTC(Number(g[y]), month - 1, Number(g[d])));
      // Rejects rollovers such as 31 February and words that are not months.
      const valid = date.getUTCMonth() === month - 1 && date.getUTCDate() === Number(g[d]);
      return valid ? [{ at: g.index ?? 0, iso: date.toISOString().slice(0, 10) }] : [];
    });
    if (dates.length) return dates.sort((a, b) => a.at - b.at)[0].iso;
  }
  return null;
}
