// Watch Portal: creates an Olostep monitor for one opportunity's source page.
type MonitorReply = { id?: unknown; detail?: unknown; error?: unknown };

export async function POST(request: Request) {
  const { url, title } = (await request.json().catch(() => null)) ?? {};
  if (!isWebUrl(url)) {
    return Response.json({ ok: false, error: "Expected { url, title } where url is an http(s) URL" }, { status: 400 });
  }
  if (!process.env.OLOSTEP_API_KEY) {
    return Response.json({ ok: false, error: "OLOSTEP_API_KEY is not set; add it to .env.local" }, { status: 500 });
  }

  const target = new URL(url).href;
  const name = typeof title === "string" ? title.replace(/\s+/g, " ").trim().slice(0, 140) : "";
  try {
    const res = await fetch("https://api.olostep.com/v1/monitors", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OLOSTEP_API_KEY}`, "Content-Type": "application/json" },
      // url_to_monitor is not in Olostep's documented schema and alone gets HTTP 400 (query is required),
      // so the query names the page and source_policy keeps every run on it. Runs default to every hour.
      body: JSON.stringify({
        url_to_monitor: target,
        query: `Watch ${target}${name ? ` ("${name}")` : ""} for changes to deadlines, eligibility or application status.`,
        source_policy: { include_urls: [target] },
      }),
      // Olostep drafts the monitor's workflow before replying, so allow more time than a scan call (the SDK allows 150 s).
      signal: AbortSignal.timeout(120_000),
    });
    const raw: MonitorReply | null = await res.json().catch(() => null);
    if (!res.ok) {
      const detail = raw?.detail ?? raw?.error;
      throw new Error(`Olostep monitors failed with HTTP ${res.status}${typeof detail === "string" ? `: ${detail}` : ""}`);
    }
    if (typeof raw?.id !== "string") throw new Error("Olostep returned no monitor ID");
    return Response.json({ ok: true, url: target, monitorId: raw.id, raw });
  } catch (err) {
    return Response.json({ ok: false, error: err instanceof Error ? err.message : "Monitor request failed" }, { status: 502 });
  }
}

// Same rule as the scan route: only http(s) URLs.
const isWebUrl = (url: unknown): url is string =>
  typeof url === "string" && URL.canParse(url) && /^https?:$/.test(new URL(url).protocol);
