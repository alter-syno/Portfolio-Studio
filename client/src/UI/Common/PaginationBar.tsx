"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

function buildPageSlots(
  current: number,
  total: number
): Array<number | "ellipsis"> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, total, current]);
  if (current > 1) pages.add(current - 1);
  if (current < total) pages.add(current + 1);
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const slots: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    const val = sorted[i];
    if (i > 0 && val - sorted[i - 1] > 1) {
      slots.push("ellipsis");
    }
    slots.push(val);
  }
  return slots;
}

export function PaginationBar({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  if (totalPages <= 1) return null;

  const safePage = Math.max(1, Math.min(page, totalPages));
  const slots = buildPageSlots(safePage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-4 font-mono text-[0.72rem] text-ink-muted"
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, safePage - 1))}
        disabled={safePage <= 1}
        aria-label="Previous page"
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Prev</span>
      </button>

      <div className="flex items-center gap-1">
        {slots.map((slot, idx) =>
          slot === "ellipsis" ? (
            <span
              key={`e-${idx}`}
              className="px-1.5 text-[0.72rem] text-ink-muted"
            >
              …
            </span>
          ) : (
            <button
              key={slot}
              type="button"
              onClick={() => onPageChange(slot)}
              aria-current={slot === safePage ? "page" : undefined}
              className={`grid h-8 min-w-8 cursor-pointer place-items-center rounded-[2px] border px-2 text-[0.72rem] transition-colors ${
                slot === safePage
                  ? "border-ink bg-ink text-paper"
                  : "border-rule bg-paper text-ink-soft hover:border-ink hover:text-ink"
              }`}
            >
              {slot}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
        disabled={safePage >= totalPages}
        aria-label="Next page"
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
}
