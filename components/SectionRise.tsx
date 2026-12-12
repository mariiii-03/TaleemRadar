"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Main spaces rise from below as they scroll into view and lift away as they leave, like stacked sheets.
// Nothing moves until JS runs, and prefers-reduced-motion keeps every space still. While a space waits
// below, its scroll margin grows by the rise offset so in-page links still land on its top.
export default function SectionRise({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        el.dataset.rise = e.isIntersecting ? "in" : e.boundingClientRect.top > 0 ? "below" : "above";
      },
      // "In" while the space overlaps the band from 35% to 88% of the viewport height.
      { rootMargin: "-35% 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="transition-[translate,scale,opacity] duration-[550ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] data-[rise=above]:-translate-y-6 data-[rise=above]:scale-[0.98] data-[rise=below]:translate-y-12 data-[rise=below]:opacity-0 data-[rise=below]:[&>*]:scroll-mt-16"
    >
      {children}
    </div>
  );
}
