"use client";

import type { FormEvent } from "react";
import { ArrowLeft, Check } from "lucide-react";

export function GuestbookSettingsForm({
  username,
  website,
  saving,
  onUsernameChange,
  onWebsiteChange,
  onBack,
  onSubmit,
}: {
  username: string;
  website: string;
  saving: boolean;
  onUsernameChange: (v: string) => void;
  onWebsiteChange: (v: string) => void;
  onBack: () => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="m-0 font-serif text-[1.2rem] font-normal text-ink">
            Profile settings
          </h2>
          <p className="mt-0.5 mb-0 font-mono text-[0.7rem] text-ink-muted">
            Your unique username appears on all your notes.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper-deep px-2.5 py-1 font-mono text-[0.7rem] text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          <ArrowLeft className="h-3 w-3" />
          <span>Back</span>
        </button>
      </div>

      <div>
        <label
          htmlFor="gb-settings-username"
          className="mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.08em] text-ink"
        >
          Username * (unique, required)
        </label>
        <div className="flex items-center rounded-[2px] border border-rule bg-paper-deep/40 focus-within:border-ink">
          <span className="pl-3 font-mono text-[0.82rem] text-ink-muted">
            @
          </span>
          <input
            id="gb-settings-username"
            required
            value={username}
            onChange={(e) =>
              onUsernameChange(e.target.value.replace(/^@+/, ""))
            }
            placeholder="yourname"
            className="w-full bg-transparent px-2 py-2 font-mono text-[0.8rem] text-ink outline-none"
          />
        </div>
        <p className="mt-1 mb-0 font-mono text-[0.64rem] text-ink-muted">
          3–30 chars: letters, numbers, dots, hyphens, or underscores.
        </p>
      </div>

      <div>
        <label
          htmlFor="gb-settings-website"
          className="mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.08em] text-ink-muted"
        >
          Website (optional)
        </label>
        <input
          id="gb-settings-website"
          type="url"
          value={website}
          onChange={(e) => onWebsiteChange(e.target.value)}
          placeholder="https://yoursite.dev"
          className="w-full rounded-[2px] border border-rule bg-paper-deep/40 px-3 py-2 font-mono text-[0.8rem] text-ink outline-none focus:border-ink"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-ink bg-ink px-4 py-2.5 font-mono text-[0.78rem] text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Check className="h-3.5 w-3.5" />
        <span>{saving ? "Saving..." : "Save Settings"}</span>
      </button>
    </form>
  );
}
