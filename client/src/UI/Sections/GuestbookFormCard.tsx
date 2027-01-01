"use client";

import type { FormEvent } from "react";
import { Lock, PenLine } from "lucide-react";

export function GuestbookFormCard({
  signedIn,
  entryCount,
  handle,
  website,
  message,
  submitting,
  cooldown,
  onHandleChange,
  onWebsiteChange,
  onMessageChange,
  onSubmit,
}: {
  signedIn: boolean;
  entryCount: number;
  handle: string;
  website: string;
  message: string;
  submitting: boolean;
  cooldown: number;
  onHandleChange: (v: string) => void;
  onWebsiteChange: (v: string) => void;
  onMessageChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex h-full flex-col justify-between space-y-4 rounded-[2px] border border-ink bg-paper-card p-5 shadow-[6px_8px_0_var(--ink)] min-[768px]:p-6"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <h2 className="m-0 font-serif text-[1.25rem] font-normal text-ink">
            Leave a note
          </h2>
          <span className="font-mono text-[0.7rem] text-ink-muted">
            {entryCount} {entryCount === 1 ? "entry" : "entries"} signed
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="gb-handle"
              className="mb-1 block font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted"
            >
              Handle (optional)
            </label>
            <input
              id="gb-handle"
              disabled={!signedIn}
              value={handle}
              onChange={(e) => onHandleChange(e.target.value)}
              placeholder="@github or role"
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.82rem] text-ink outline-none focus:border-ink disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="gb-website"
              className="mb-1 block font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink-muted"
            >
              Website (optional)
            </label>
            <input
              id="gb-website"
              type="url"
              disabled={!signedIn}
              value={website}
              onChange={(e) => onWebsiteChange(e.target.value)}
              placeholder="https://yoursite.dev"
              className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.82rem] text-ink outline-none focus:border-ink disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="gb-message"
              className="font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink"
            >
              Note *
            </label>
            <span className="font-mono text-[0.66rem] text-ink-muted">
              {message.length}/400
            </span>
          </div>
          <textarea
            id="gb-message"
            rows={3}
            maxLength={400}
            disabled={!signedIn}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder={
              signedIn
                ? "Say hello, share feedback, or drop what you're building..."
                : "Sign in on the left to unlock the guestbook composer..."
            }
            className="w-full rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.82rem] leading-relaxed text-ink outline-none focus:border-ink disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="font-mono text-[0.7rem] text-ink-muted">
          {signedIn
            ? "You can edit or delete your notes anytime"
            : "Sign in with Google or GitHub to post"}
        </span>
        <button
          type="submit"
          disabled={!signedIn || submitting || cooldown > 0}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-ink bg-ink px-4 py-2 font-mono text-[0.78rem] text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {signedIn ? (
            <PenLine className="h-3.5 w-3.5" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
          <span>
            {!signedIn
              ? "Sign in to post"
              : submitting
                ? "Signing..."
                : cooldown > 0
                  ? `Wait ${cooldown}s`
                  : "Sign Guestbook"}
          </span>
        </button>
      </div>
    </form>
  );
}
