"use client";

import { useEffect, useRef, useState } from "react";
import { profiles, type Opportunity, type ProfileId } from "@/data/mockOpportunities";

// Roadmap curve traced from the reference sketch on a 720 x 1280 canvas: top arc (01), right bend (02),
// inner loop, lower bend (03) and a bottom sweep through 04 that runs out past the right edge. It starts
// left of the canvas so it enters from the panel edge on wide screens.
const ROAD =
  "M-380 372 C-358 363 -293 338 -250 318 S-157 270 -120 250 S-60 213 -30 196 S28 159 60 146 S129 125 160 120 S217 112 245 117 S306 130 330 147 S376 194 390 222 S410 289 414 318 S415 369 412 395 S406 448 398 474 S378 529 362 552 S321 598 300 611 S255 630 236 628 S194 610 184 596 S170 561 174 544 S191 506 208 494 S254 474 278 474 S329 483 350 496 S390 530 402 550 S421 593 424 616 S423 665 418 690 S401 741 392 767 S372 820 366 846 S356 902 355 926 S355 972 362 992 S376 1026 396 1044 S457 1086 485 1099 S538 1118 566 1122 S621 1123 650 1120 S708 1111 740 1104 S803 1088 840 1078 S913 1057 960 1046 S1093 1016 1120 1010";

// Each marker's point on ROAD (viewBox units), the share of ROAD's length drawn when the stroke reaches it
// (measured on ROAD, so re-measure if the path changes) and where its text sits from md up.
const stops = [
  { x: 245, y: 117, at: 0.224, place: "md:left-[62.5%] md:top-[7%] md:w-[35%]" },
  { x: 412, y: 395, at: 0.344, place: "md:left-[64%] md:top-[29%] md:w-[33%]" },
  { x: 392, y: 767, at: 0.656, place: "md:right-[55.5%] md:top-[57.5%] md:w-[38%] md:text-right" },
  { x: 485, y: 1099, at: 0.786, place: "md:right-[44%] md:top-[87%] md:w-[44%] md:text-right" },
];

// Pen height (viewBox units) -> share of ROAD drawn. Anchoring on the markers lights each step as the pen
// passes it, even though the lead-in and the loop use length without moving down the page.
const anchors = [[-120, 0], ...stops.map((s) => [s.y, s.at]), [1180, 1]];

function share(pen: number) {
  for (let i = 1; i < anchors.length; i++) {
    const [y0, a0] = anchors[i - 1];
    const [y1, a1] = anchors[i];
    if (pen <= y1) return pen <= y0 ? a0 : a0 + ((pen - y0) / (y1 - y0)) * (a1 - a0);
  }
  return 1;
}

const tapeText = Array.from({ length: 8 }, () => "APPLICATIONS • DEADLINE • INTERNSHIPS •").join(" ");
// Loose ribbons down the side edges (viewBox 120 x 1000); the right one mirrors the left so its text still reads.
const RIBBON_LEFT = "M64 -40 C120 140 8 300 60 480 S118 820 52 1040";
const RIBBON_RIGHT = "M56 -40 C0 140 112 300 60 480 S2 820 68 1040";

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

  const road = useRef<HTMLDivElement>(null);
  // Share of the road drawn. It starts at 1 so the server render, and visitors who prefer reduced motion,
  // get the finished road with every step shown.
  const [drawn, setDrawn] = useState(1);

  useEffect(() => {
    const el = road.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = el.getBoundingClientRect();
      // The pen sits 65% down the viewport.
      setDrawn(Math.round(share(((innerHeight * 0.65 - top) / height) * 1280) * 1000) / 1000);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-4 px-3 sm:px-4">
      <div className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-14 sm:px-10">
        <SideRibbon id="ribbon-left" d={RIBBON_LEFT} className="left-0 top-[44%] -translate-x-[40%]" />
        <SideRibbon id="ribbon-right" d={RIBBON_RIGHT} className="right-0 top-[13%] translate-x-[40%]" />

        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 id="process-title" className="max-w-xl text-balance font-display text-4xl leading-tight sm:text-5xl">
            Four steps, then <em>a clear checklist.</em>
          </h2>
          <p className="max-w-xs text-sm text-paper/80">From your profile to the exact documents you need, before the deadline.</p>
        </div>

        <div ref={road} className="relative mt-12 md:mx-auto md:mt-10 md:aspect-[720/1280] md:max-w-[780px]">
          <svg aria-hidden viewBox="0 0 720 1280" fill="none" className="absolute inset-0 hidden size-full overflow-visible md:block">
            <path d={ROAD} strokeWidth="28" strokeLinecap="round" className="stroke-paper/10" />
            <path
              d={ROAD}
              strokeWidth="28"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              style={{ strokeDashoffset: 1 - drawn }}
              className="stroke-accent motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300 motion-safe:ease-out"
            />
          </svg>

          <ol className="relative space-y-8 md:absolute md:inset-0 md:space-y-0">
            {steps.map((step, i) => {
              const { x, y, at, place } = stops[i];
              const reached = drawn >= at;
              return (
                <li
                  key={step.title}
                  className="relative flex gap-4 before:absolute before:-bottom-8 before:left-6 before:top-14 before:w-0.5 before:-translate-x-1/2 before:bg-paper/15 last:before:hidden md:pointer-events-none md:absolute md:inset-0 md:block md:before:hidden"
                >
                  <span
                    aria-hidden
                    style={{ left: `${x / 7.2}%`, top: `${y / 12.8}%` }}
                    className={`grid size-12 shrink-0 place-items-center rounded-full bg-main font-display text-lg text-paper ring-4 ring-ink transition-colors duration-500 md:absolute md:-translate-x-1/2 md:-translate-y-1/2 ${
                      reached ? "" : "md:bg-canvas md:text-paper/60"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <div
                    className={`md:pointer-events-auto md:absolute ${place} motion-safe:transition motion-safe:duration-500 ${
                      reached ? "" : "md:translate-y-3 md:opacity-0"
                    }`}
                  >
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-paper/80">{step.text}</p>
                    <p className="mt-4 inline-flex rounded-full bg-paper/10 px-3 py-1 text-xs font-semibold">{step.stat}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

// Decorative ribbon on the panel's side edges (lg and up), with its text printed in place: it doesn't scroll.
// The road itself stays a clean strip.
function SideRibbon({ id, d, className }: { id: string; d: string; className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 1000" fill="none" className={`absolute hidden h-[900px] w-[120px] overflow-visible lg:block ${className}`}>
      <path id={id} d={d} strokeWidth="34" className="stroke-accent" />
      <text dominantBaseline="central" className="fill-ink text-[13px] font-black tracking-[0.25em]">
        <textPath href={`#${id}`} startOffset="2%">
          {tapeText}
        </textPath>
      </text>
    </svg>
  );
}
