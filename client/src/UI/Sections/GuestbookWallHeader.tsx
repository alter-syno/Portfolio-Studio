"use client";

import { MessageSquarePlus } from "lucide-react";

export function GuestbookWallHeader({
  loading,
  count,
  signedIn,
  onOpenComposer,
}: {
  loading: boolean;
  count: number;
  signedIn: boolean;
  onOpenComposer: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-paper-card px-4 py-3 font-mono text-[0.76rem]">
      <span className="text-ink-muted">
        {loading
          ? "Loading community wall..."
          : `${count} ${count === 1 ? "note" : "notes"} on the wall`}
      </span>
      <button
        type="button"
        onClick={onOpenComposer}
        className="inline-flex cursor-pointer items-center gap-1.5 text-ink underline decoration-1 underline-offset-4 transition-colors hover:text-accent"
      >
        <MessageSquarePlus className="h-3.5 w-3.5" />
        <span>{signedIn ? "Leave a note" : "Sign in to write"}</span>
      </button>
    </div>
  );
}
