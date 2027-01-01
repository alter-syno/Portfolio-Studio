"use client";

import { useRef, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";

export interface PendingGuestbookPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);
const MAX_BYTES = 5 * 1024 * 1024;
export const MAX_GUESTBOOK_IMAGES = 5;

export function GuestbookImagePicker({
  existingUrls,
  pendingFiles,
  onRemoveExisting,
  onAddPending,
  onRemovePending,
  onError,
}: {
  existingUrls: string[];
  pendingFiles: PendingGuestbookPhoto[];
  onRemoveExisting: (url: string) => void;
  onAddPending: (items: PendingGuestbookPhoto[]) => void;
  onRemovePending: (id: string) => void;
  onError: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const totalCount = existingUrls.length + pendingFiles.length;
  const remaining = Math.max(0, MAX_GUESTBOOK_IMAGES - totalCount);

  function handleSelect(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    if (files.length > remaining) {
      onError(
        `You can attach up to ${MAX_GUESTBOOK_IMAGES} images per note (${remaining} slot${remaining === 1 ? "" : "s"} left).`
      );
      return;
    }

    const accepted: PendingGuestbookPhoto[] = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        onError("Only JPEG, PNG, WebP, AVIF, and GIF images are allowed.");
        return;
      }
      if (file.size > MAX_BYTES) {
        onError(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (accepted.length > 0) onAddPending(accepted);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-ink-muted">
          Photos ({totalCount}/{MAX_GUESTBOOK_IMAGES})
        </span>
        <button
          type="button"
          disabled={remaining === 0}
          onClick={() => inputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2 py-1 font-mono text-[0.68rem] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>Add photos</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          multiple
          onChange={handleSelect}
          className="hidden"
        />
      </div>

      {totalCount > 0 ? (
        <div className="flex flex-wrap gap-2">
          {existingUrls.map((url) => (
            <div
              key={url}
              className="relative h-14 w-14 overflow-hidden rounded-[2px] border border-rule bg-paper-deep"
            >
              <img
                src={url}
                alt="Attached photo"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveExisting(url)}
                aria-label="Remove attached photo"
                className="absolute top-0.5 right-0.5 grid h-4 w-4 cursor-pointer place-items-center rounded-full bg-ink/80 text-paper hover:bg-maroon"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}

          {pendingFiles.map((item) => (
            <div
              key={item.id}
              className="relative h-14 w-14 overflow-hidden rounded-[2px] border border-accent bg-paper-deep"
            >
              <img
                src={item.previewUrl}
                alt={item.file.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemovePending(item.id)}
                aria-label="Remove selected photo"
                className="absolute top-0.5 right-0.5 grid h-4 w-4 cursor-pointer place-items-center rounded-full bg-ink/80 text-paper hover:bg-maroon"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
