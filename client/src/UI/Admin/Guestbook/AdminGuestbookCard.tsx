"use client";

import { useState } from "react";
import { ExternalLink, Heart, Pin } from "lucide-react";
import type { GuestbookEntry } from "@/Types/Portfolio";
import { ImageCarousel } from "@/UI/Common/ImageCarousel";
import type { PendingGuestbookPhoto } from "@/UI/Sections/GuestbookImagePicker";
import { AdminGuestbookCardActions } from "@/UI/Admin/Guestbook/AdminGuestbookCardActions";
import { AdminGuestbookEditForm } from "@/UI/Admin/Guestbook/AdminGuestbookEditForm";

export interface AdminGuestbookEditDraft {
  entry: GuestbookEntry;
  name: string;
  handle: string;
  website: string;
  message: string;
  existingImages: string[];
  pendingFiles: File[];
  pinned: boolean;
  approved: boolean;
  onSuccess: () => void;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getEditedLabel(entry: GuestbookEntry): string {
  if (entry.editedBy === "admin") return " (edited by admin)";
  if (entry.editedBy === "user" || entry.updatedAt) return " (edited)";
  return "";
}

export function AdminGuestbookCard({
  entry,
  canUpdate,
  canDelete,
  busyId,
  onTogglePin,
  onToggleApproved,
  onRequestSaveEdit,
  onRequestDelete,
  onOpenLightbox,
  onPhotoError,
}: {
  entry: GuestbookEntry;
  canUpdate: boolean;
  canDelete: boolean;
  busyId: string | null;
  onTogglePin: (entry: GuestbookEntry) => void;
  onToggleApproved: (entry: GuestbookEntry) => void;
  onRequestSaveEdit: (draft: AdminGuestbookEditDraft) => void;
  onRequestDelete: (entry: GuestbookEntry) => void;
  onOpenLightbox: (images: string[], index: number) => void;
  onPhotoError: (msg: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(entry.name);
  const [handle, setHandle] = useState(entry.handle ?? "");
  const [website, setWebsite] = useState(entry.website ?? "");
  const [message, setMessage] = useState(entry.message);
  const [images, setImages] = useState<string[]>(entry.images ?? []);
  const [pendingPhotos, setPendingPhotos] = useState<PendingGuestbookPhoto[]>(
    []
  );
  const [pinned, setPinned] = useState(Boolean(entry.pinned));
  const [approved, setApproved] = useState(entry.approved !== false);

  const isBusy = busyId === entry.id;
  const entryImages = entry.images ?? [];
  const reactionsCount = Array.isArray(entry.reactions)
    ? entry.reactions.length
    : 0;

  function startEdit() {
    setName(entry.name);
    setHandle(entry.handle ?? "");
    setWebsite(entry.website ?? "");
    setMessage(entry.message);
    setImages(entry.images ?? []);
    setPendingPhotos([]);
    setPinned(Boolean(entry.pinned));
    setApproved(entry.approved !== false);
    setEditing(true);
  }

  function cancelEdit() {
    pendingPhotos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPendingPhotos([]);
    setEditing(false);
  }

  return (
    <article
      className={`flex flex-col justify-between gap-3 rounded-[2px] border bg-paper-card/95 p-5 transition-colors hover:border-ink ${
        entry.pinned
          ? "border-ink/50 border-t-[2.5px] border-t-accent"
          : entry.approved === false
            ? "border-maroon/40 opacity-85"
            : "border-rule"
      }`}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {entry.pinned ? (
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-accent">
                <Pin className="h-3 w-3" />
                <span>Pinned</span>
              </span>
            ) : null}
            <span
              className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.08em] ${
                entry.approved === false
                  ? "border-maroon/40 bg-maroon/10 text-maroon"
                  : "border-forest/40 bg-forest/10 text-forest"
              }`}
            >
              {entry.approved === false ? "Hidden" : "Visible"}
            </span>
          </div>

          {!editing ? (
            <AdminGuestbookCardActions
              entry={entry}
              canUpdate={canUpdate}
              canDelete={canDelete}
              isBusy={isBusy}
              onTogglePin={onTogglePin}
              onToggleApproved={onToggleApproved}
              onStartEdit={startEdit}
              onRequestDelete={onRequestDelete}
            />
          ) : null}
        </div>

        {editing ? (
          <AdminGuestbookEditForm
            name={name}
            handle={handle}
            website={website}
            message={message}
            images={images}
            pendingPhotos={pendingPhotos}
            approved={approved}
            pinned={pinned}
            onNameChange={setName}
            onHandleChange={setHandle}
            onWebsiteChange={setWebsite}
            onMessageChange={setMessage}
            onRemoveImage={(url) =>
              setImages((prev) => prev.filter((u) => u !== url))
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
            onApprovedChange={setApproved}
            onPinnedChange={setPinned}
            onPhotoError={onPhotoError}
            onCancel={cancelEdit}
            onSave={() =>
              onRequestSaveEdit({
                entry,
                name,
                handle,
                website,
                message,
                existingImages: images,
                pendingFiles: pendingPhotos.map((p) => p.file),
                pinned,
                approved,
                onSuccess: cancelEdit,
              })
            }
          />
        ) : (
          <>
            <p className="m-0 whitespace-pre-wrap text-[0.88rem] leading-[1.68] text-ink">
              &ldquo;{entry.message}&rdquo;
            </p>
            {entryImages.length > 0 ? (
              <ImageCarousel
                images={entryImages}
                altPrefix={`${entry.name}'s photo`}
                onOpenLightbox={(idx) => onOpenLightbox(entryImages, idx)}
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

        <div className="flex items-center gap-2.5 text-[0.64rem] text-ink-muted">
          <span>
            {formatDate(entry.createdAt)}
            {getEditedLabel(entry)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-[2px] border border-rule bg-paper px-1.5 py-0.5 text-[0.64rem]">
            <Heart className="h-3 w-3" />
            <span>{reactionsCount}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
