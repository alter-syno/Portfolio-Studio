"use client";

import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { GuestbookFeedSkeleton } from "@/UI/Skeletons/CommunitySkeletons";
import type { GuestbookEntry } from "@/Types/Portfolio";

function formatNoteDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function GuestbookFeed({
  entries,
  loading,
  page,
  pageSize,
  onPageChange,
}: {
  entries: GuestbookEntry[];
  loading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (next: number) => void;
}) {
  if (loading) return <GuestbookFeedSkeleton />;

  if (entries.length === 0) {
    return (
      <div className="rounded-[2px] border border-rule bg-paper-card p-8 text-center font-mono text-[0.82rem] text-ink-muted">
        No notes yet—be the first to sign the guestbook!
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageEntries = entries.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
        {pageEntries.map((entry) => (
          <article
            key={entry.id}
            className="flex flex-col justify-between gap-3 rounded-[2px] border border-rule bg-paper-card p-5 transition-colors hover:border-ink"
          >
            <p className="m-0 whitespace-pre-wrap text-[0.88rem] leading-[1.68] text-ink">
              &ldquo;{entry.message}&rdquo;
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 font-mono text-[0.72rem]">
              <div className="flex min-w-0 items-center gap-2">
                <strong className="truncate font-medium text-ink">
                  {entry.name}
                </strong>
                {entry.handle ? (
                  <span className="truncate text-ink-muted">
                    {entry.handle}
                  </span>
                ) : null}
                {entry.website ? (
                  <a
                    href={entry.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${entry.name}'s website`}
                    className="inline-flex text-accent hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
              <span className="text-[0.66rem] text-ink-muted">
                {formatNoteDate(entry.createdAt)}
              </span>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-rule pt-4 font-mono text-[0.74rem] text-ink-muted">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-3 py-1.5 text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <span>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            disabled={safePage >= totalPages}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-3 py-1.5 text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
