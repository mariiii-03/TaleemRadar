"use client";

import { useSyncExternalStore } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

// Today's local date as a UTC timestamp. The server snapshot is null, so the
// prerendered HTML never depends on the clock and hydration always matches.
const subscribe = () => () => {};
const getToday = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};

export default function DeadlineBadge({ deadline }: { deadline: string }) {
  const today = useSyncExternalStore(subscribe, getToday, () => null);
  const days = today === null ? null : Math.round((Date.parse(deadline) - today) / 86_400_000);

  const label =
    days === null ? formatDate(deadline)
    : days < 0 ? "Closed"
    : days === 0 ? "Closes today"
    : `${days} day${days === 1 ? "" : "s"} left`;
  const tone =
    days === null || days > 7 ? "bg-ink text-paper"
    : days < 0 ? "text-ink ring-1 ring-inset ring-ink/30"
    : "bg-accent text-ink";

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
