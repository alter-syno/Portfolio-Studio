"use client";

import { Eye, EyeOff, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import type { GuestbookEntry } from "@/Types/Portfolio";
import { Tooltip } from "@/UI/Common/Tooltip";

export function AdminGuestbookCardActions({
  entry,
  canUpdate,
  canDelete,
  isBusy,
  onTogglePin,
  onToggleApproved,
  onStartEdit,
  onRequestDelete,
}: {
  entry: GuestbookEntry;
  canUpdate: boolean;
  canDelete: boolean;
  isBusy: boolean;
  onTogglePin: (entry: GuestbookEntry) => void;
  onToggleApproved: (entry: GuestbookEntry) => void;
  onStartEdit: () => void;
  onRequestDelete: (entry: GuestbookEntry) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {canUpdate ? (
        <>
          <Tooltip
            align="end"
            content={entry.pinned ? "Unpin note" : "Pin to top"}
          >
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onTogglePin(entry)}
              aria-label={entry.pinned ? "Unpin note" : "Pin note"}
              className={`inline-flex cursor-pointer items-center rounded-[2px] border p-1 transition-colors disabled:opacity-45 ${
                entry.pinned
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-rule bg-paper text-ink-muted hover:border-ink hover:text-ink"
              }`}
            >
              {entry.pinned ? (
                <PinOff className="h-3.5 w-3.5" />
              ) : (
                <Pin className="h-3.5 w-3.5" />
              )}
            </button>
          </Tooltip>
          <Tooltip
            align="end"
            content={
              entry.approved === false
                ? "Approve and show publicly"
                : "Hide from public wall"
            }
          >
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onToggleApproved(entry)}
              aria-label={
                entry.approved === false ? "Approve note" : "Hide note"
              }
              className="inline-flex cursor-pointer items-center rounded-[2px] border border-rule bg-paper p-1 text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-45"
            >
              {entry.approved === false ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
            </button>
          </Tooltip>
          <Tooltip align="end" content="Edit post">
            <button
              type="button"
              disabled={isBusy}
              onClick={onStartEdit}
              aria-label="Edit guestbook post"
              className="inline-flex cursor-pointer items-center rounded-[2px] border border-rule bg-paper p-1 text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-45"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
        </>
      ) : null}
      {canDelete ? (
        <Tooltip align="end" content="Delete post">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onRequestDelete(entry)}
            aria-label="Delete guestbook post"
            className="inline-flex cursor-pointer items-center rounded-[2px] border border-rule bg-paper p-1 text-ink-muted transition-colors hover:border-maroon hover:text-maroon disabled:opacity-45"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </Tooltip>
      ) : null}
    </div>
  );
}
