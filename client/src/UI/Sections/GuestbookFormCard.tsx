"use client";

import type { FormEvent } from "react";
import { PenLine } from "lucide-react";
import {
  GuestbookImagePicker,
  type PendingGuestbookPhoto,
} from "@/UI/Sections/GuestbookImagePicker";

export function GuestbookFormCard({
  handle,
  website,
  message,
  pendingPhotos,
  submitting,
  cooldown,
  onHandleChange,
  onWebsiteChange,
  onMessageChange,
  onAddPhotos,
  onRemovePhoto,
  onPhotoError,
  onSubmit,
}: {
  handle: string;
  website: string;
  message: string;
  pendingPhotos: PendingGuestbookPhoto[];
  submitting: boolean;
  cooldown: number;
  onHandleChange: (v: string) => void;
  onWebsiteChange: (v: string) => void;
  onMessageChange: (v: string) => void;
  onAddPhotos: (items: PendingGuestbookPhoto[]) => void;
  onRemovePhoto: (id: string) => void;
  onPhotoError: (msg: string) => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3.5 p-5">
      <div>
        <h2 className="m-0 font-serif text-[1.2rem] font-normal text-ink">
          Leave a note
        </h2>
        <p className="mt-0.5 mb-0 font-mono text-[0.7rem] text-ink-muted">
          You can edit or delete your notes anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="gb-handle"
            className="mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.08em] text-ink-muted"
          >
            Handle (optional)
          </label>
          <input
            id="gb-handle"
            value={handle}
            onChange={(e) => onHandleChange(e.target.value)}
            placeholder="@github or role"
            className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.8rem] text-ink outline-none focus:border-ink"
          />
        </div>

        <div>
          <label
            htmlFor="gb-website"
            className="mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.08em] text-ink-muted"
          >
            Website (optional)
          </label>
          <input
            id="gb-website"
            type="url"
            value={website}
            onChange={(e) => onWebsiteChange(e.target.value)}
            placeholder="https://yoursite.dev"
            className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.8rem] text-ink outline-none focus:border-ink"
          />
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="gb-message"
            className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-ink"
          >
            Note *
          </label>
          <span className="font-mono text-[0.64rem] text-ink-muted">
            {message.length}/400
          </span>
        </div>
        <textarea
          id="gb-message"
          rows={3}
          maxLength={400}
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="Say hello, share feedback, or drop what you're building..."
          className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.8rem] leading-relaxed text-ink outline-none focus:border-ink"
        />
      </div>

      <GuestbookImagePicker
        existingUrls={[]}
        pendingFiles={pendingPhotos}
        onRemoveExisting={() => {}}
        onAddPending={onAddPhotos}
        onRemovePending={onRemovePhoto}
        onError={onPhotoError}
      />

      <button
        type="submit"
        disabled={submitting || cooldown > 0}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-ink bg-ink px-4 py-2.5 font-mono text-[0.78rem] text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PenLine className="h-3.5 w-3.5" />
        <span>
          {submitting
            ? "Signing..."
            : cooldown > 0
              ? `Wait ${cooldown}s`
              : "Sign Guestbook"}
        </span>
      </button>
    </form>
  );
}
