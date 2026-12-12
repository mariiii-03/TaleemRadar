import { profiles, type Opportunity, type ProfileId } from "@/data/mockOpportunities";

export default function ProcessStrip({ profile, ranked }: { profile: ProfileId; ranked: Opportunity[] }) {
  const eligible = ranked.filter((o) => o.match[profile] > 0);
  const strong = eligible.filter((o) => o.match[profile] >= 75).length;
  const docs = eligible.reduce((sum, o) => sum + o.documents.length, 0);

  const steps = [
    { title: "Profile", text: "Pick a preset or add your class, marks, field and city.", stat: profiles[profile].label },
    { title: "Live Search & Scrape", text: "University, HEC and company pages are scanned for open calls.", stat: `${ranked.length} open listings` },
    { title: "Eligibility Check", text: "Each listing is scored against your level, marks and field.", stat: `${eligible.length} eligible · ${strong} strong` },
    { title: "Checklist", text: "Every match lists the documents to prepare, with a countdown.", stat: `${docs} documents to prepare` },
  ];

  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-4 px-3 sm:px-4">
      <div className="rounded-[28px] bg-ink px-6 py-14 sm:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 id="process-title" className="max-w-xl text-balance font-display text-4xl leading-tight sm:text-5xl">
            Four steps, then <em>a clear checklist.</em>
          </h2>
          <p className="max-w-xs text-sm text-paper/80">From your profile to the exact documents you need, before the deadline.</p>
        </div>

        <div aria-hidden className="mt-12 hidden h-1.5 rounded-full bg-paper/10 lg:block">
          <div className="h-full w-3/4 rounded-full bg-accent" />
        </div>
        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:-mt-[27px] lg:grid-cols-4 lg:gap-8">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <span className="grid size-12 place-items-center rounded-full bg-main font-display text-lg text-paper ring-4 ring-ink">
                0{i + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper/80">{step.text}</p>
              <p className="mt-4 inline-flex rounded-full bg-paper/10 px-3 py-1 text-xs font-semibold">{step.stat}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
