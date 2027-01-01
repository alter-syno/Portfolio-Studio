"use client";

import { Check, X } from "lucide-react";
import {
  GuestbookImagePicker,
  type PendingGuestbookPhoto,
} from "@/UI/Sections/GuestbookImagePicker";

export function AdminGuestbookEditForm({
  name,
  handle,
  website,
  message,
  images,
  pendingPhotos,
  approved,
  pinned,
  onNameChange,
  onHandleChange,
  onWebsiteChange,
  onMessageChange,
  onRemoveImage,
  onAddPending,
  onRemovePending,
  onApprovedChange,
  onPinnedChange,
  onPhotoError,
  onCancel,
  onSave,
}: {
  name: string;
  handle: string;
  website: string;
  message: string;
  images: string[];
  pendingPhotos: PendingGuestbookPhoto[];
  approved: boolean;
  pinned: boolean;
  onNameChange: (v: string) => void;
  onHandleChange: (v: string) => void;
  onWebsiteChange: (v: string) => void;
  onMessageChange: (v: string) => void;
  onRemoveImage: (url: string) => void;
  onAddPending: (items: PendingGuestbookPhoto[]) => void;
  onRemovePending: (id: string) => void;
  onApprovedChange: (v: boolean) => void;
  onPinnedChange: (v: boolean) => void;
  onPhotoError: (msg: string) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Visitor name"
          className="w-full rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.76rem] text-ink outline-none focus:border-ink"
        />
        <input
          value={handle}
          onChange={(e) => onHandleChange(e.target.value)}
          placeholder="@handle (optional)"
          className="w-full rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.76rem] text-ink outline-none focus:border-ink"
        />
      </div>
      <input
        value={website}
        onChange={(e) => onWebsiteChange(e.target.value)}
        placeholder="https:// (optional)"
        className="w-full rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.76rem] text-ink outline-none focus:border-ink"
      />
      <textarea
        rows={3}
        maxLength={400}
        value={message}
        onChange={(e) => onMessageChange(e.target.value)}
        className="w-full rounded-[2px] border border-ink bg-paper px-3 py-2 font-mono text-[0.8rem] text-ink outline-none"
      />
      <GuestbookImagePicker
        existingUrls={images}
        pendingFiles={pendingPhotos}
        onRemoveExisting={onRemoveImage}
        onAddPending={onAddPending}
        onRemovePending={onRemovePending}
        onError={onPhotoError}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[0.72rem] text-ink">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => onApprovedChange(e.target.checked)}
            />
            Visible
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => onPinnedChange(e.target.checked)}
            />
            Pinned
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-ink-soft hover:border-ink"
          >
            <X className="h-3 w-3" />
            <span>Cancel</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-ink bg-ink px-2.5 py-1 font-mono text-[0.72rem] text-paper"
          >
            <Check className="h-3 w-3" />
            <span>Save</span>
          </button>
        </div>
      </div>
    </div>
  );
}
