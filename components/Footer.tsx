const tapeWords = Array.from({ length: 8 }, () => "Deadline ahead");

export default function Footer() {
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="relative overflow-hidden rounded-[28px] bg-ink px-6 pb-48 pt-14 sm:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-xl text-balance font-display text-4xl leading-tight sm:text-5xl">
              Let&apos;s see what you <em>qualify for.</em>
            </h2>
            <a href="#top" className="mt-6 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper">
              Pick a profile
            </a>
          </div>
          <p className="max-w-xs text-sm text-paper/80">
            Taleem Radar is a demo. Listings, dates and eligibility notes are mock data. Confirm everything on the official
            source before you apply.
          </p>
        </div>

        <div aria-hidden>
          <Tape className="bottom-14 -rotate-[5deg]" />
          <Tape className="bottom-14 rotate-[4deg]" reverse />
        </div>
      </div>
    </footer>
  );
}

function Tape({ className, reverse = false }: { className: string; reverse?: boolean }) {
  return (
    <div className={`absolute -inset-x-10 overflow-hidden bg-accent py-2.5 shadow-lg shadow-ink/60 ${className}`}>
      <div className={`flex w-max motion-safe:animate-marquee ${reverse ? "[animation-direction:reverse]" : ""}`}>
        {[...tapeWords, ...tapeWords].map((word, i) => (
          <span key={i} className="pr-10 text-sm font-black uppercase tracking-[0.25em] text-ink">
            {word} <span className="pl-6">///</span>
          </span>
        ))}
      </div>
    </div>
  );
}
