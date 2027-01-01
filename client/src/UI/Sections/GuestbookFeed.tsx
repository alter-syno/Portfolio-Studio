"use client";

import { PaginationBar } from "@/UI/Common/PaginationBar";
import { GuestbookFeedSkeleton } from "@/UI/Skeletons/CommunitySkeletons";
import { GuestbookNoteCard } from "@/UI/Sections/GuestbookNoteCard";
import type { GuestbookEntry } from "@/Types/Portfolio";

export interface GuestbookViewEntry extends GuestbookEntry {
  isOwner?: boolean;
  hasReacted?: boolean;
  reactionCount?: number;
}

export interface PendingEditDraft {
  id: string;
  name: string;
  handle: string;
  website: string;
  message: string;
  existingImages: string[];
  pendingFiles: File[];
  onSuccess: () => void;
}

export function GuestbookFeed({
  entries,
  loading,
  signedIn,
  page,
  pageSize,
  onPageChange,
  onRequestSaveEdit,
  onRequestDelete,
  onToggleReaction,
  onOpenLightbox,
  onPhotoError,
}: {
  entries: GuestbookViewEntry[];
  loading: boolean;
  signedIn: boolean;
  page: number;
  pageSize: number;
  onPageChange: (next: number) => void;
  onRequestSaveEdit: (draft: PendingEditDraft) => void;
  onRequestDelete: (entry: GuestbookViewEntry) => void;
  onToggleReaction: (id: string) => Promise<void>;
  onOpenLightbox: (images: string[], index: number) => void;
  onPhotoError: (msg: string) => void;
}) {
  if (loading) return <GuestbookFeedSkeleton />;

  if (entries.length === 0) {
    return (
      <div className="rounded-[2px] border border-rule bg-paper-card p-8 text-center font-mono text-[0.82rem] text-ink-muted">
        No notes yet—click the chat button at the bottom right to be the first!
      </div>
    );
  }

  const ordered = [...entries].sort((a, b) => {
    const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pinDiff !== 0) return pinDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const totalPages = Math.max(1, Math.ceil(ordered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageEntries = ordered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
        {pageEntries.map((entry) => (
          <GuestbookNoteCard
            key={entry.id}
            entry={entry}
            signedIn={signedIn}
            onRequestSaveEdit={onRequestSaveEdit}
            onRequestDelete={onRequestDelete}
            onToggleReaction={onToggleReaction}
            onOpenLightbox={onOpenLightbox}
            onPhotoError={onPhotoError}
          />
        ))}
      </div>

      <PaginationBar
        page={safePage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
}
