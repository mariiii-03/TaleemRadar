"use client";

import { useState } from "react";
import { categoryLabels, profiles, type Category, type Opportunity, type ProfileId } from "@/data/mockOpportunities";
import DeadlineBadge, { formatDate } from "./DeadlineBadge";

type Filter = Category | "all";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "admission", label: "Admissions" },
  { id: "scholarship", label: "Scholarships" },
  { id: "internship", label: "Internships" },
  { id: "hackathon", label: "Hackathons" },
];

export default function Opportunities({ profile, ranked }: { profile: ProfileId; ranked: Opportunity[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  // Checked documents live here, keyed "id:index", so they survive filtering.
  const [done, setDone] = useState<Set<string>>(() => new Set());
  const shown = filter === "all" ? ranked : ranked.filter((o) => o.category === filter);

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
            Sorted by best match for <strong className="text-paper">{profiles[profile].label}</strong>. Mock data, so dates
            are illustrative.
          </p>
        </div>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = filter === f.id;
            const count = f.id === "all" ? ranked.length : ranked.filter((o) => o.category === f.id).length;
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

      <div className="mt-12 grid gap-x-6 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((o) => (
          <OpportunityCard key={o.id} o={o} profile={profile} done={done} onToggleDoc={toggleDoc} />
        ))}
      </div>
    </section>
  );
}

type CardProps = { o: Opportunity; profile: ProfileId; done: Set<string>; onToggleDoc: (key: string) => void };

function OpportunityCard({ o, profile, done, onToggleDoc }: CardProps) {
  const [open, setOpen] = useState(false);
  const ready = o.documents.filter((_, i) => done.has(`${o.id}:${i}`)).length;
  const panelId = `${o.id}-docs`;

  return (
    <article className="relative pt-8">
      {/* Folder tab */}
      <span className="absolute left-0 top-0 flex h-9 items-center rounded-t-2xl bg-ink pl-5 pr-10 text-[11px] font-bold uppercase tracking-[0.18em] text-paper [clip-path:polygon(0_0,calc(100%-22px)_0,100%_100%,0_100%)]">
        {categoryLabels[o.category]}
      </span>

      <div className="rounded-3xl rounded-tl-none bg-ink p-1.5 pt-3 shadow-xl shadow-ink/30">
        {/* Paper sheet peeking out of the folder; it lifts when the checklist opens */}
        <div aria-hidden className={`mx-5 h-3 rounded-t-lg bg-paper/70 transition-transform duration-300 ${open ? "-translate-y-1.5" : ""}`} />

        <div className="rounded-[20px] bg-paper p-5 text-ink">
          <div className="flex items-start justify-between gap-3">
            <p className="pt-1 text-xs font-semibold uppercase tracking-wider text-ink/75">{o.org}</p>
            <DeadlineBadge deadline={o.deadline} />
          </div>
          <h3 className="mt-3 font-display text-2xl leading-tight text-main">{o.title}</h3>
          <p className="mt-2 text-sm text-ink/80">{o.perk}</p>
          <p className="mt-1 text-sm text-ink/80">
            {o.location} · Closes {formatDate(o.deadline)}
          </p>

          <div className="mt-4 flex flex-col items-start gap-1.5">
            <MatchTag score={o.match[profile]} />
            <span className="text-xs text-ink/80">{o.why[profile]}</span>
          </div>

          <div className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4">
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

function MatchTag({ score }: { score: number }) {
  const [label, tone] =
    score >= 75 ? [`Strong match · ${score}%`, "bg-secondary text-paper"]
    : score > 0 ? [`Partial match · ${score}%`, "text-secondary ring-1 ring-inset ring-secondary"]
    : ["Not eligible", "text-ink/75 ring-1 ring-inset ring-ink/25"];
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>;
}
