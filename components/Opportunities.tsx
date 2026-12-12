"use client";

import { useState } from "react";
import {
  categoryLabels,
  profiles,
  type Category,
  type Opportunity,
  type ProfileId,
  type ScanCategory,
  type ScanItem,
  type ScanResponse,
} from "@/data/mockOpportunities";
import DeadlineBadge, { formatDate } from "./DeadlineBadge";

type Filter = Category | "all";
// Watch Portal state for one source URL. monitorId outlives unwatching, so watching again reuses the monitor.
type Watch = { state: "starting" | "watching" | "off"; text: string; monitorId?: string };

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "admission", label: "Admissions" },
  { id: "scholarship", label: "Scholarships" },
  { id: "internship", label: "Internships" },
  { id: "hackathon", label: "Hackathons" },
];

// Fits a scan result into the card shape. Its score and note only apply to the scanned profile.
const fromScan = (s: ScanItem, profile: ProfileId): Opportunity => ({
  id: s.id,
  category: s.category,
  title: s.title,
  org: new URL(s.sourceUrl).hostname.replace(/^www\./, ""),
  location: "Pakistan",
  perk: "Found by Live Scan",
  deadline: s.deadline ?? "", // empty: no date found on the page
  match: { fsc: 0, cs: 0, [profile]: s.match },
  why: { fsc: "", cs: "", [profile]: s.eligibility },
  documents: s.checklist,
  url: s.sourceUrl,
});

export default function Opportunities({ profile, ranked }: { profile: ProfileId; ranked: Opportunity[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  // Checked documents live here, keyed "id:index", so they survive filtering.
  const [done, setDone] = useState<Set<string>>(() => new Set());
  // Watch Portal state keyed by source URL, kept here for the same reason.
  const [watch, setWatch] = useState<Record<string, Watch>>({});
  // Live results keyed "profile:filter". A key without results shows the mock listings.
  const [live, setLive] = useState<Record<string, Opportunity[]>>({});
  const [status, setStatus] = useState<{ key: string; text: string } | null>(null);
  const [scanning, setScanning] = useState(false);
  // Folder opened by a tap on touch screens, where hover can't open it. One at a time.
  const [pinned, setPinned] = useState<string | null>(null);

  const key = `${profile}:${filter}`;
  const listFor = (f: Filter) => live[`${profile}:${f}`] ?? (f === "all" ? ranked : ranked.filter((o) => o.category === f));
  const shown = listFor(filter);

  async function liveScan() {
    if (scanning) return;
    const scanKey = key;
    const scanProfile = profile;
    const category: ScanCategory = filter === "all" ? "all" : `${filter}s`;
    setScanning(true);
    let items: Opportunity[] = [];
    let text: string;
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileKey: scanProfile, category }),
      });
      const data: Partial<ScanResponse> & { error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !data.items) throw new Error(data.error ?? `HTTP ${res.status}`);
      items = data.items.map((s) => fromScan(s, scanProfile));
      text = !items.length
        ? "Live Scan found no listings, so mock data is shown."
        : `${items.length} live result${items.length === 1 ? "" : "s"}, ${
            data.cached ? "from the 60-minute cache (0 credits)" : `${data.creditsConsumed ?? "unknown"} Olostep credits`
          }.`;
    } catch (err) {
      text = `Live Scan failed (${err instanceof Error ? err.message : "unknown error"}), so mock data is shown.`;
    }
    setLive((prev) => {
      const next = { ...prev };
      if (items.length) next[scanKey] = items;
      else delete next[scanKey];
      return next;
    });
    setStatus({ key: scanKey, text });
    setScanning(false);
  }

  async function toggleWatch({ url, title }: Opportunity) {
    const set = (w: Watch) => setWatch((prev) => ({ ...prev, [url]: w }));
    const { state, monitorId }: Partial<Watch> = watch[url] ?? {};
    if (state === "starting") return;
    // Unwatching only changes this UI: no route deletes Olostep monitors, so the monitor keeps running
    // and watching again reuses it instead of creating a duplicate.
    if (state === "watching") return set({ state: "off", text: `Unwatched here; ${monitorId} still runs on Olostep.`, monitorId });
    if (monitorId) return set({ state: "watching", text: `Watching · ${monitorId}`, monitorId });

    set({ state: "starting", text: "Creating an Olostep monitor…" });
    try {
      const res = await fetch("/api/monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, title }),
      });
      const data: { monitorId?: string; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !data.monitorId) throw new Error(data.error ?? `HTTP ${res.status}`);
      set({ state: "watching", text: `Watching · ${data.monitorId}`, monitorId: data.monitorId });
    } catch (err) {
      set({ state: "off", text: `Watch failed (${err instanceof Error ? err.message : "unknown error"}).` });
    }
  }

  const toggleDoc = (key: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  return (
    <section id="opportunities" aria-labelledby="opportunities-title" className="scroll-mt-4 px-9 py-20 sm:px-14">
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div>
          <h2 id="opportunities-title" className="font-display text-4xl leading-tight sm:text-5xl">
            Open <em>right now</em>
          </h2>
          <p className="mt-3 max-w-md text-sm text-paper/80">
            Sorted by best match for <strong className="text-paper">{profiles[profile].label}</strong>.{" "}
            {live[key] ? "Live web results, so confirm details on each source." : "Mock data, so dates are illustrative."}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={liveScan}
              aria-disabled={scanning}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper aria-disabled:cursor-wait aria-disabled:opacity-80"
            >
              {scanning && (
                <span aria-hidden className="size-3.5 rounded-full border-2 border-ink/30 border-t-ink motion-safe:animate-spin" />
              )}
              {scanning ? "Scanning…" : "Live Scan"}
            </button>
            <p role="status" className="max-w-xs text-xs text-paper/80">
              {scanning ? "Searching the web for open listings…" : status?.key === key ? status.text : ""}
            </p>
          </div>
        </div>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = filter === f.id;
            const count = listFor(f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active ? "bg-paper text-ink" : "text-paper ring-1 ring-inset ring-paper/30 hover:ring-paper/70"
                }`}
              >
                {f.label} <span className={active ? "text-ink/70" : "text-paper/70"}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        aria-busy={scanning}
        className={`mt-12 grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity md:grid-cols-2 xl:grid-cols-3 ${scanning ? "opacity-60" : ""}`}
      >
        {shown.map((o) => (
          <OpportunityCard
            key={o.id}
            o={o}
            profile={profile}
            done={done}
            onToggleDoc={toggleDoc}
            watch={watch[o.url]}
            onToggleWatch={toggleWatch}
            pinned={pinned === o.id}
            onPin={setPinned}
          />
        ))}
      </div>
    </section>
  );
}

type CardProps = {
  o: Opportunity;
  profile: ProfileId;
  done: Set<string>;
  onToggleDoc: (key: string) => void;
  watch?: Watch;
  onToggleWatch: (o: Opportunity) => void;
  pinned: boolean;
  onPin: (id: string | null) => void;
};

// Styles for an open folder: pointer hover, keyboard focus inside it, or a tap on touch screens.
const opened = {
  folder: "hover:z-10 focus-within:z-10 data-open:z-10",
  backSheet: "group-hover:-translate-y-1.5 group-focus-within:-translate-y-1.5 group-data-open:-translate-y-1.5",
  face: "group-hover:opacity-0 group-focus-within:opacity-0 group-data-open:opacity-0",
  sheet:
    "group-hover:shadow-2xl group-hover:[clip-path:inset(-2rem)] group-focus-within:shadow-2xl group-focus-within:[clip-path:inset(-2rem)] group-data-open:shadow-2xl group-data-open:[clip-path:inset(-2rem)]",
};

function OpportunityCard({ o, profile, done, onToggleDoc, watch, onToggleWatch, pinned, onPin }: CardProps) {
  const [open, setOpen] = useState(false);
  const watching = watch?.state === "watching";
  const starting = watch?.state === "starting";
  const ready = o.documents.filter((_, i) => done.has(`${o.id}:${i}`)).length;
  const panelId = `${o.id}-docs`;

  return (
    <article
      data-open={pinned || undefined}
      onClick={(e) => {
        // Touch screens have no hover: a tap outside the folder's controls opens or closes it.
        if (matchMedia("(hover: hover)").matches || (e.target as Element).closest("a, button, label")) return;
        onPin(pinned ? null : o.id);
      }}
      className={`group relative h-[25rem] pt-8 ${opened.folder}`}
    >
      {/* Folder tab */}
      <span className="absolute left-0 top-0 flex h-9 items-center rounded-t-2xl bg-ink pl-5 pr-10 text-[11px] font-bold uppercase tracking-[0.18em] text-paper [clip-path:polygon(0_0,calc(100%-22px)_0,100%_100%,0_100%)]">
        {categoryLabels[o.category]}
      </span>

      {/* Every folder has the same fixed size, however much its listing says */}
      <div className="relative h-full rounded-3xl rounded-tl-none bg-ink shadow-xl shadow-ink/30">
        {/* Back sheet peeking out of the folder; it lifts when the folder opens */}
        <div aria-hidden className={`absolute inset-x-6 top-3 h-3 rounded-t-lg bg-paper/70 transition-transform duration-300 ${opened.backSheet}`} />

        {/* Closed folder face, so a resting folder always shows its title */}
        <div aria-hidden className={`absolute inset-x-1.5 bottom-1.5 top-20 flex flex-col px-5 pb-4 pt-5 transition-opacity duration-300 ${opened.face}`}>
          <p className="line-clamp-3 font-display text-2xl leading-tight text-paper">{o.title}</p>
          <p className="mt-2 line-clamp-2 text-sm text-paper/75">{o.perk}</p>
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-paper/15 pt-4 text-xs font-semibold text-paper/80">
            <MatchTag score={o.match[profile]} onDark />
            <span>
              {ready}/{o.documents.length} documents
            </span>
          </div>
        </div>

        {/* Full details on paper. Closed, only the top strip (organisation and deadline) shows; open, the sheet
            covers the face and may overlap the folders below, so the grid never moves. */}
        <div
          className={`absolute inset-x-1.5 top-6 flex min-h-[calc(100%-1.875rem)] flex-col rounded-[20px] bg-paper p-5 text-ink transition-[clip-path,box-shadow] duration-500 ease-out [clip-path:inset(0_0_calc(100%-3.5rem)_0)] ${opened.sheet}`}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="pt-1 text-xs font-semibold uppercase tracking-wider text-ink/75">{o.org}</p>
            {o.deadline ? (
              <DeadlineBadge deadline={o.deadline} />
            ) : (
              <span className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ring-ink/30">No date found</span>
            )}
          </div>
          <h3 className="mt-3 font-display text-2xl leading-tight text-main">{o.title}</h3>
          <p className="mt-2 text-sm text-ink/80">{o.perk}</p>
          <p className="mt-1 text-sm text-ink/80">
            {o.location} · {o.deadline ? `Closes ${formatDate(o.deadline)}` : "Check the deadline on the source"}
          </p>

          <div className="mt-4 flex flex-col items-start gap-1.5">
            <MatchTag score={o.match[profile]} />
            <span className="text-xs text-ink/80">{o.why[profile]}</span>
          </div>

          <div className="mb-5 mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              aria-pressed={watching}
              aria-disabled={starting}
              onClick={() => onToggleWatch(o)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition aria-disabled:cursor-wait aria-disabled:opacity-80 ${
                watching ? "bg-secondary text-paper hover:bg-main" : "text-main ring-1 ring-inset ring-main/40 hover:ring-main"
              }`}
            >
              {starting ? (
                <span aria-hidden className="size-3 rounded-full border-2 border-main/30 border-t-main motion-safe:animate-spin" />
              ) : (
                watching && <span aria-hidden className="size-1.5 rounded-full bg-current" />
              )}
              Watch Portal
            </button>
            <p role="status" className="text-xs text-ink/80">
              {watch?.text}
            </p>
          </div>

          <div className="mt-auto flex items-center gap-3 border-t border-ink/10 pt-4">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen(!open)}
              className="flex flex-1 items-center gap-2 rounded-lg py-1 text-left text-sm font-semibold"
            >
              <svg viewBox="0 0 20 20" aria-hidden className={`size-4 transition-transform ${open ? "rotate-90" : ""}`}>
                <path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Document checklist
              <span className="ml-auto text-xs text-ink/75">
                {ready}/{o.documents.length}
              </span>
            </button>
            <a
              href={o.url}
              target="_blank"
              rel="noopener noreferrer"
              title={o.url}
              className="shrink-0 rounded-full bg-main px-4 py-2 text-xs font-semibold text-paper transition hover:bg-secondary"
            >
              Source ↗<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>

          <div
            id={panelId}
            inert={!open}
            className={`grid transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
          >
            <div className="overflow-hidden">
              <div className="mt-3 h-1.5 rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-secondary transition-all" style={{ width: `${(ready / o.documents.length) * 100}%` }} />
              </div>
              <ul className="mt-3 space-y-1">
                {o.documents.map((doc, i) => {
                  const key = `${o.id}:${i}`;
                  const checked = done.has(key);
                  return (
                    <li key={key}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-ink/5">
                        <input type="checkbox" checked={checked} onChange={() => onToggleDoc(key)} className="size-4 accent-secondary" />
                        <span className={checked ? "text-ink/70 line-through" : ""}>{doc}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function MatchTag({ score, onDark = false }: { score: number; onDark?: boolean }) {
  const [label, tone] =
    score >= 75 ? [`Strong match · ${score}%`, "bg-secondary text-paper"]
    : score > 0 ? [`Partial match · ${score}%`, `${onDark ? "text-paper" : "text-secondary"} ring-1 ring-inset ring-secondary`]
    : ["Not eligible", onDark ? "text-paper/75 ring-1 ring-inset ring-paper/30" : "text-ink/75 ring-1 ring-inset ring-ink/25"];
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>;
}
