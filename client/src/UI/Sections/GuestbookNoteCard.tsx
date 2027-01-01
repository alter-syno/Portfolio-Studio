"use client";

import { useState } from "react";
import {
  Check,
  ExternalLink,
  Heart,
  Pencil,
  Pin,
  Trash2,
  X,
} from "lucide-react";
import { ImageCarousel } from "@/UI/Common/ImageCarousel";
import { Tooltip } from "@/UI/Common/Tooltip";
import {
  GuestbookImagePicker,
  type PendingGuestbookPhoto,
} from "@/UI/Sections/GuestbookImagePicker";
import type {
  GuestbookViewEntry,
  PendingEditDraft,
} from "@/UI/Sections/GuestbookFeed";

function formatNoteDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getEditedBadge(entry: GuestbookViewEntry): string {
  if (entry.editedBy === "admin") return " (edited by admin)";
  if (entry.editedBy === "user" || entry.updatedAt) return " (edited)";
  return "";
}

export function GuestbookNoteCard({
  entry,
  signedIn,
  onRequestSaveEdit,
  onRequestDelete,
  onToggleReaction,
  onOpenLightbox,
  onPhotoError,
}: {
  entry: GuestbookViewEntry;
  signedIn: boolean;
  onRequestSaveEdit: (draft: PendingEditDraft) => void;
  onRequestDelete: (entry: GuestbookViewEntry) => void;
  onToggleReaction: (id: string) => Promise<void>;
  onOpenLightbox: (images: string[], index: number) => void;
  onPhotoError: (msg: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editMessage, setEditMessage] = useState(entry.message);
  const [editHandle, setEditHandle] = useState(entry.handle ?? "");
  const [editWebsite, setEditWebsite] = useState(entry.website ?? "");
  const [editImages, setEditImages] = useState<string[]>(entry.images ?? []);
  const [pendingPhotos, setPendingPhotos] = useState<PendingGuestbookPhoto[]>(
    []
  );

  const count = entry.reactionCount ?? entry.reactions?.length ?? 0;
  const images = entry.images ?? [];

  function startEdit() {
    setEditMessage(entry.message);
    setEditHandle(entry.handle ?? "");
    setEditWebsite(entry.website ?? "");
    setEditImages(entry.images ?? []);
    setPendingPhotos([]);
    setEditing(true);
  }

  function cancelEdit() {
    pendingPhotos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPendingPhotos([]);
    setEditing(false);
  }

  return (
    <article
      className={`flex flex-col justify-between gap-3 rounded-[2px] border bg-paper-card p-5 transition-colors hover:border-ink ${
        entry.pinned
          ? "border-ink/50 border-t-[2.5px] border-t-accent"
          : "border-rule"
      }`}
    >
      <div className="space-y-3">
        {entry.pinned ? (
          <span className="inline-flex items-center gap-1 rounded-[2px] border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-accent">
            <Pin className="h-3 w-3" />
            <span>Pinned</span>
          </span>
        ) : null}

        {editing ? (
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
            <GuestbookImagePicker
              existingUrls={editImages}
              pendingFiles={pendingPhotos}
              onRemoveExisting={(url) =>
                setEditImages((prev) => prev.filter((u) => u !== url))
              }
              onAddPending={(items) =>
                setPendingPhotos((prev) => [...prev, ...items])
              }
              onRemovePending={(id) => {
                setPendingPhotos((prev) => {
                  const target = prev.find((p) => p.id === id);
                  if (target) URL.revokeObjectURL(target.previewUrl);
                  return prev.filter((p) => p.id !== id);
                });
              }}
              onError={onPhotoError}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-ink-soft hover:border-ink"
              >
                <X className="h-3 w-3" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onRequestSaveEdit({
                    id: entry.id,
                    name: entry.name,
                    handle: editHandle,
                    website: editWebsite,
                    message: editMessage,
                    existingImages: editImages,
                    pendingFiles: pendingPhotos.map((p) => p.file),
                    onSuccess: cancelEdit,
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-ink bg-ink px-2.5 py-1 font-mono text-[0.72rem] text-paper"
              >
                <Check className="h-3 w-3" />
                <span>Save</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="m-0 whitespace-pre-wrap text-[0.88rem] leading-[1.68] text-ink">
              &ldquo;{entry.message}&rdquo;
            </p>
            {images.length > 0 ? (
              <ImageCarousel
                images={images}
                altPrefix={`${entry.name}'s photo`}
                onOpenLightbox={(idx) => onOpenLightbox(images, idx)}
              />
            ) : null}
          </>
        )}
      </div>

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
            <span className="truncate text-ink-muted">{entry.handle}</span>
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
            {getEditedBadge(entry)}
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

          {entry.isOwner && !editing ? (
            <>
              <Tooltip align="end" content="Edit your note">
                <button
                  type="button"
                  onClick={startEdit}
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
}
