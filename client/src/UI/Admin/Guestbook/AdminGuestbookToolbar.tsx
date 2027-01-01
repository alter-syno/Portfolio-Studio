"use client";

import { RefreshCw } from "lucide-react";

export type GuestbookFilterMode = "all" | "pinned" | "hidden";

export function AdminGuestbookToolbar({
  count,
  filter,
  onFilterChange,
  onRefresh,
}: {
  count: number;
  filter: GuestbookFilterMode;
  onFilterChange: (next: GuestbookFilterMode) => void;
  onRefresh: () => void;
}) {
  const pillClass = (active: boolean) =>
    `cursor-pointer rounded-[2px] border px-2.5 py-1 font-mono text-[0.72rem] transition-colors ${
      active
        ? "border-ink bg-ink text-paper"
        : "border-rule bg-paper text-ink-soft hover:border-ink hover:text-ink"
    }`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-paper-card/95 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-serif text-[1.1rem] text-ink">
          Guestbook Wall
        </span>
        <span className="font-mono text-[0.72rem] text-ink-muted">
          ({count} {count === 1 ? "note" : "notes"})
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["all", "pinned", "hidden"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onFilterChange(mode)}
            className={pillClass(filter === mode)}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </button>
        ))}
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-ink-soft hover:border-ink hover:text-ink"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>
    </div>
  );
}
