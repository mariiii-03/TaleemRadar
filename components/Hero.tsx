"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { categoryLabels, profiles, type Opportunity, type ProfileId } from "@/data/mockOpportunities";
import DeadlineBadge from "./DeadlineBadge";

type Props = {
  profile: ProfileId;
  onProfileChange: (id: ProfileId) => void;
  ranked: Opportunity[];
};

const profileIds = Object.keys(profiles) as ProfileId[];

export default function Hero({ profile, onProfileChange, ranked }: Props) {
  const matches = ranked.filter((o) => o.match[profile] > 0).length;
  const brand = useRef<HTMLAnchorElement>(null);

  return (
    <section className="p-3 sm:p-4">
      <div className="overflow-hidden rounded-[28px] bg-paper text-ink">
        <header className="flex items-center justify-between gap-4 px-6 py-5 sm:px-10">
          <a ref={brand} href="#top" className="flex items-center gap-2.5 whitespace-nowrap font-display text-xl text-main sm:text-2xl">
            <Logo /> Taleem Radar
          </a>
          <nav aria-label="Primary" className="hidden gap-8 text-sm font-medium md:flex">
            <a href="#process" className="underline-offset-4 hover:text-main hover:underline">How it works</a>
            <a href="#opportunities" className="underline-offset-4 hover:text-main hover:underline">Opportunities</a>
          </nav>
        </header>
        <Splash target={brand} />

        <div className="grid items-center gap-14 px-6 pb-10 pt-6 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:pb-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
              Admissions · Scholarships · Internships · Hackathons
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,5.75rem)] leading-[0.95] tracking-[-0.02em] text-main">
              Every open door, <em className="block">on your radar.</em>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/80">
              Taleem Radar tracks deadlines for Pakistani students, checks what you qualify for and hands you the
              document checklist.
            </p>

            <fieldset className="mt-8 max-w-xl">
              <legend className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/75">Quick profile</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {profileIds.map((id) => (
                  <label key={id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="profile"
                      value={id}
                      checked={profile === id}
                      onChange={() => onProfileChange(id)}
                      className="peer sr-only"
                    />
                    <span className="block h-full rounded-2xl px-4 py-3.5 ring-1 ring-ink/15 transition hover:ring-ink/40 peer-checked:bg-main peer-checked:text-paper peer-checked:ring-main peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                      <span className="block font-semibold">{profiles[id].label}</span>
                      <span className="mt-0.5 block text-sm opacity-80">{profiles[id].detail}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href="#opportunities" className="rounded-full bg-accent px-6 py-3 font-semibold text-ink transition hover:bg-main hover:text-paper">
                See matches
              </a>
            </div>
          </div>

          <div className="relative lg:mt-12">
            <RadarRings />
            <CardStack profile={profile} items={ranked.slice(0, 3)} more={matches - 3} />
          </div>
        </div>

        <p className="relative px-6 pb-6 pt-8 text-xs text-ink/75 sm:px-10 lg:pt-12 lg:text-right">
          Demo listings: dates are illustrative, so always confirm on the official source.
        </p>
      </div>
    </section>
  );
}

type Lifted = { o: Opportunity; profile: ProfileId; n: number };

const LIFT_MS = 360; // matches --animate-deck-out in globals.css

function CardStack({ profile, items, more }: { profile: ProfileId; items: Opportunity[]; more: number }) {
  const [front, setFront] = useState(0);
  // The card lifting away after a switch. It is only a picture: the real front card has already changed,
  // so rapid clicks just replace it and nothing queues up.
  const [lifted, setLifted] = useState<Lifted | null>(null);
  // After the first switch the front card enters with the deck motion instead of the page-load rise.
  const [dealt, setDealt] = useState(false);
  const shown = useRef({ profile, top: items[0] });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lifts = useRef(0);

  const [top, ...rest] = items.map((_, i) => items[(front + i) % items.length]);
  const back = ["inset-x-3 top-[76px] z-10 rotate-2 bg-main [animation-delay:90ms]", "inset-x-8 top-0 z-0 -rotate-4 bg-secondary"];

  const lift = (o: Opportunity, from: ProfileId) => {
    clearTimeout(timer.current);
    setDealt(true);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setLifted(null);
    setLifted({ o, profile: from, n: ++lifts.current });
    timer.current = setTimeout(() => setLifted(null), LIFT_MS);
  };

  const next = () => {
    if (items.length < 2) return;
    lift(top, profile);
    setFront((f) => (f + 1) % items.length);
  };

  // A new profile deals a new deck: the old front card lifts away and the new best match comes forward.
  useLayoutEffect(() => {
    if (shown.current.profile === profile) return;
    lift(shown.current.top, shown.current.profile);
    setFront(0);
  }, [profile]);
  useEffect(() => {
    shown.current = { profile, top };
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <ol aria-label={`Top matches for ${profiles[profile].label}`} className="relative isolate mx-auto max-w-md pt-[156px]">
        <li
          key={top.id}
          onClick={next}
          className={`relative z-20 cursor-pointer rounded-3xl bg-paper p-6 shadow-2xl shadow-ink/30 ring-1 ring-ink/10 ${
            dealt ? "motion-safe:animate-deck-in" : "motion-safe:animate-rise motion-safe:[animation-delay:180ms]"
          }`}
        >
          <FrontCard o={top} profile={profile}>
            {/* No handler of its own: its click bubbles to the card, so it advances once. */}
            <button type="button" className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold text-main ring-1 ring-inset ring-main/40 transition hover:ring-main">
              Next match →
            </button>
          </FrontCard>
          {more > 0 && (
            <span className="absolute -bottom-4 -right-3 -rotate-6 rounded-full bg-accent px-3.5 py-1.5 text-sm font-bold text-ink shadow-lg shadow-ink/20">
              +{more} more
            </span>
          )}
        </li>
        {lifted && (
          <li
            key={lifted.n}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-[156px] -z-10 rounded-3xl bg-paper p-6 shadow-2xl shadow-ink/30 ring-1 ring-ink/10 motion-safe:animate-deck-out"
          >
            <FrontCard o={lifted.o} profile={lifted.profile} />
          </li>
        )}
        {rest.map((o, i) => (
          <li
            key={o.id}
            className={`absolute h-56 rounded-3xl p-5 text-paper shadow-xl shadow-ink/20 motion-safe:animate-rise motion-safe:transition-[top,inset-inline,left,right,rotate,background-color] motion-safe:duration-[360ms] motion-safe:ease-[cubic-bezier(0.2,0.7,0.2,1)] ${back[i]}`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-80">
              {categoryLabels[o.category]} · {o.match[profile]}%
            </p>
            <p className="mt-1.5 truncate font-display text-xl">{o.title}</p>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="sr-only">
        {dealt ? `Showing ${top.title}` : ""}
      </p>
    </>
  );
}

// Intro: navy radar (dot, rings, sweep), then paper with the emblem and wordmark, which glide to the navbar
// logo as the page shows. The whole timeline is CSS (splash-* keyframes), so it also ends without JS;
// prefers-reduced-motion hides it at once.
function Splash({ target }: { target: RefObject<HTMLAnchorElement | null> }) {
  const [on, setOn] = useState(true);
  const mark = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const to = target.current?.getBoundingClientRect();
    const el = mark.current;
    if (!to || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return setOn(false);
    el.style.setProperty("--splash-x", `${to.left + to.width / 2 - innerWidth / 2}px`);
    el.style.setProperty("--splash-y", `${to.top + to.height / 2 - innerHeight / 2}px`);
    const t = setTimeout(() => setOn(false), 3700);
    return () => clearTimeout(t);
  }, [target]);

  if (!on) return null;
  return (
    <div aria-hidden className="fixed inset-0 z-50 grid place-items-center overflow-hidden motion-safe:animate-splash-screen motion-reduce:hidden">
      <div className="absolute inset-0 grid place-items-center motion-safe:animate-splash-radar">
        {[0, 0.3, 0.6].map((d) => (
          <span key={d} style={{ animationDelay: `${d}s` }} className="absolute size-[90vmax] rounded-full border-2 border-paper/50 motion-safe:animate-splash-ring" />
        ))}
        <span className="absolute size-44 rounded-full bg-[conic-gradient(var(--color-accent)_0_16%,transparent_16%)] opacity-90 motion-safe:animate-[sweep_1.4s_linear_infinite]" />
        <span className="relative size-4 rounded-full bg-paper ring-8 ring-paper/20" />
      </div>
      <div ref={mark} className="flex items-center gap-2.5 whitespace-nowrap font-display text-xl text-main motion-safe:animate-splash-brand sm:text-2xl">
        <Logo />
        <span className="motion-safe:animate-splash-word">Taleem Radar</span>
      </div>
    </div>
  );
}

function FrontCard({ o, profile, children }: { o: Opportunity; profile: ProfileId; children?: ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
          Top match · {categoryLabels[o.category]}
        </p>
        <DeadlineBadge deadline={o.deadline} />
      </div>
      <p className="mt-4 font-display text-2xl leading-[1.1] text-main sm:text-3xl">{o.title}</p>
      <p className="mt-2 text-sm text-ink/80">
        {o.org} · {o.location}
      </p>
      <div className="mt-6 flex justify-between text-xs font-semibold">
        <span>Eligibility</span>
        <span>{o.match[profile]}%</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-ink/10">
        <div className="h-full rounded-full bg-secondary" style={{ width: `${o.match[profile]}%` }} />
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4 text-sm text-ink/80">
        <p>{o.documents.length} documents to prepare</p>
        {children}
      </div>
    </>
  );
}

function RadarRings() {
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(600px,100%)] -translate-x-1/2 -translate-y-1/2">
      {[0, 14, 28, 42].map((inset) => (
        <span key={inset} className="absolute rounded-full border border-main/15" style={{ inset: `${inset}%` }} />
      ))}
      <span className="absolute inset-0 rounded-full bg-[conic-gradient(transparent_75%,var(--color-accent))] opacity-30 motion-safe:animate-sweep" />
    </div>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className="size-8">
      <circle cx="16" cy="16" r="16" className="fill-main" />
      <circle cx="16" cy="16" r="9" strokeWidth="1.5" className="fill-none stroke-paper/40" />
      <path d="M16 16V2a14 14 0 0 1 13.3 9.7z" className="fill-accent" />
      <circle cx="16" cy="16" r="2.5" className="fill-paper" />
    </svg>
  );
}
