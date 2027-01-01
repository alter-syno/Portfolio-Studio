"use client";

import { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { Tooltip } from "@/UI/Common/Tooltip";
import { GuestbookFeedSkeleton } from "@/UI/Skeletons/CommunitySkeletons";
import type { GuestbookEntry } from "@/Types/Portfolio";

export interface GuestbookViewEntry extends GuestbookEntry {
  isOwner?: boolean;
  hasReacted?: boolean;
  reactionCount?: number;
}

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
  signedIn,
  page,
  pageSize,
  onPageChange,
  onSaveEdit,
  onRequestDelete,
  onToggleReaction,
}: {
  entries: GuestbookViewEntry[];
  loading: boolean;
  signedIn: boolean;
  page: number;
  pageSize: number;
  onPageChange: (next: number) => void;
  onSaveEdit: (
    id: string,
    payload: { name: string; handle: string; website: string; message: string }
  ) => Promise<boolean>;
  onRequestDelete: (entry: GuestbookViewEntry) => void;
  onToggleReaction: (id: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState("");
  const [editHandle, setEditHandle] = useState("");
  const [editWebsite, setEditWebsite] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  if (loading) return <GuestbookFeedSkeleton />;

  if (entries.length === 0) {
    return (
      <div className="rounded-[2px] border border-rule bg-paper-card p-8 text-center font-mono text-[0.82rem] text-ink-muted">
        No notes yet—sign in above to be the first!
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageEntries = entries.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  function startEdit(entry: GuestbookViewEntry) {
    setEditingId(entry.id);
    setEditMessage(entry.message);
    setEditHandle(entry.handle ?? "");
    setEditWebsite(entry.website ?? "");
  }

  async function commitEdit(entry: GuestbookViewEntry) {
    setSavingEdit(true);
    const ok = await onSaveEdit(entry.id, {
      name: entry.name,
      handle: editHandle,
      website: editWebsite,
      message: editMessage,
    });
    setSavingEdit(false);
    if (ok) setEditingId(null);
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
        {pageEntries.map((entry) => {
          const isEditing = editingId === entry.id;
          const count = entry.reactionCount ?? entry.reactions?.length ?? 0;

          return (
            <article
              key={entry.id}
              className="flex flex-col justify-between gap-3 rounded-[2px] border border-rule bg-paper-card p-5 transition-colors hover:border-ink"
            >
              {isEditing ? (
                <div className="space-y-2.5">
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={editMessage}
                    onChange={(e) => setEditMessage(e.target.value)}
                    className="w-full rounded-[2px] border border-ink bg-paper px-3 py-2 font-mono text-[0.8rem] text-ink outline-none"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      value={editHandle}
                      onChange={(e) => setEditHandle(e.target.value)}
                      placeholder="@handle (optional)"
                      className="w-full rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.74rem] text-ink outline-none focus:border-ink"
                    />
                    <input
                      value={editWebsite}
                      onChange={(e) => setEditWebsite(e.target.value)}
                      placeholder="https:// (optional)"
                      className="w-full rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.74rem] text-ink outline-none focus:border-ink"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-ink-soft hover:border-ink"
                    >
                      <X className="h-3 w-3" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingEdit}
                      onClick={() => void commitEdit(entry)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-ink bg-ink px-2.5 py-1 font-mono text-[0.72rem] text-paper disabled:opacity-50"
                    >
                      <Check className="h-3 w-3" />
                      <span>{savingEdit ? "Saving..." : "Save"}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="m-0 whitespace-pre-wrap text-[0.88rem] leading-[1.68] text-ink">
                  &ldquo;{entry.message}&rdquo;
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 font-mono text-[0.72rem]">
                <div className="flex min-w-0 items-center gap-2">
                  {entry.authorAvatar ? (
                    <img
                      src={entry.authorAvatar}
                      alt={entry.name}
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 shrink-0 rounded-full border border-rule object-cover"
                    />
                  ) : (
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-rule bg-paper-deep text-[0.64rem] text-ink">
                      {entry.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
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

                <div className="flex items-center gap-2">
                  <span className="text-[0.64rem] text-ink-muted">
                    {formatNoteDate(entry.createdAt)}
                    {entry.updatedAt ? " · edited" : ""}
                  </span>

                  <Tooltip
                    align="end"
                    content={
                      signedIn
                        ? entry.hasReacted
                          ? "Remove reaction"
                          : "Appreciate note"
                        : "Sign in to react"
                    }
                  >
                    <button
                      type="button"
                      onClick={() => void onToggleReaction(entry.id)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-[2px] border px-1.5 py-0.5 text-[0.66rem] transition-colors ${
                        entry.hasReacted
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-rule bg-paper text-ink-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      <Heart
                        className={`h-3 w-3 ${entry.hasReacted ? "fill-current" : ""}`}
                      />
                      <span>{count}</span>
                    </button>
                  </Tooltip>

                  {entry.isOwner && !isEditing ? (
                    <>
                      <Tooltip align="end" content="Edit your note">
                        <button
                          type="button"
                          onClick={() => startEdit(entry)}
                          aria-label="Edit your note"
                          className="inline-flex cursor-pointer items-center rounded-[2px] border border-rule bg-paper p-1 text-ink-muted hover:border-ink hover:text-ink"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                      </Tooltip>
                      <Tooltip align="end" content="Delete your note">
                        <button
                          type="button"
                          onClick={() => onRequestDelete(entry)}
                          aria-label="Delete your note"
                          className="inline-flex cursor-pointer items-center rounded-[2px] border border-rule bg-paper p-1 text-ink-muted hover:border-maroon hover:text-maroon"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </Tooltip>
                    </>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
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
