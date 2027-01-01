"use client";

import { signIn } from "next-auth/react";
import { LogOut, ShieldCheck } from "lucide-react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import { SocialIcon } from "@/UI/Decorations/Icons";

export function GuestbookAuthBanner({
  user,
  githubEnabled,
  onRequestSignOut,
}: {
  user: GuestbookSessionUser | null;
  githubEnabled: boolean;
  onRequestSignOut: () => void;
}) {
  if (!user) {
    return (
      <div className="flex h-full flex-col justify-between rounded-[2px] border border-ink bg-paper-card p-5 shadow-[6px_8px_0_var(--ink)] min-[768px]:p-6">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[0.66rem] uppercase tracking-[0.09em] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            <span>VISITOR ACCESS</span>
          </div>
          <h2 className="m-0 font-serif text-[1.3rem] font-normal text-ink">
            Sign in to join
          </h2>
          <p className="m-0 font-mono text-[0.76rem] leading-relaxed text-ink-soft">
            Sign in with Google or GitHub to post, edit, or delete your own
            notes and react to others—zero spam, no passwords.
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => void signIn("google", { callbackUrl: "/guestbook" })}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[2px] border border-ink bg-ink px-4 py-2.5 font-mono text-[0.78rem] text-paper transition-opacity hover:opacity-90"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45c-.28 1.48-1.12 2.74-2.38 3.58v2.98h3.85c2.25-2.07 3.57-5.12 3.57-8.59z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.85-2.98c-1.07.72-2.44 1.15-4.1 1.15-3.15 0-5.82-2.13-6.77-4.99H1.25v3.08C3.22 21.29 7.29 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.23 14.27A7.2 7.2 0 0 1 4.85 12c0-.79.14-1.55.38-2.27V6.65H1.25A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.25 5.35l3.98-3.08z"
              />
              <path
                fill="#EA4335"
                d="M12 4.74c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.29 0 3.22 2.71 1.25 6.65l3.98 3.08c.95-2.86 3.62-4.99 6.77-4.99z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {githubEnabled ? (
            <button
              type="button"
              onClick={() =>
                void signIn("github", { callbackUrl: "/guestbook" })
              }
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[2px] border border-ink bg-paper px-4 py-2.5 font-mono text-[0.78rem] text-ink transition-colors hover:bg-paper-deep"
            >
              <span className="inline-flex h-4 w-4 items-center justify-center [&>svg]:h-4 [&>svg]:w-4">
                <SocialIcon name="github" />
              </span>
              <span>Continue with GitHub</span>
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-4 rounded-[2px] border border-ink bg-paper-card p-5 shadow-[6px_8px_0_var(--ink)] min-[768px]:p-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-rule pb-2.5">
          <span className="font-mono text-[0.66rem] uppercase tracking-[0.09em] text-ink-muted">
            SIGNED IN
          </span>
          <span className="rounded-[2px] border border-rule bg-paper px-1.5 py-0.5 font-mono text-[0.62rem] uppercase text-ink-muted">
            {user.provider}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-full border border-rule object-cover"
            />
          ) : (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink bg-ink font-mono text-[0.85rem] text-paper">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <div className="truncate font-serif text-[1.08rem] text-ink">
              {user.name}
            </div>
            {user.email ? (
              <div className="truncate font-mono text-[0.7rem] text-ink-muted">
                {user.email}
              </div>
            ) : null}
          </div>
        </div>

        <p className="m-0 font-mono text-[0.72rem] leading-relaxed text-ink-soft">
          Your notes are linked to this account—edit, delete, or react anytime.
        </p>
      </div>

      <button
        type="button"
        onClick={onRequestSignOut}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-rule bg-paper px-3 py-2 font-mono text-[0.74rem] text-ink-soft transition-colors hover:border-ink hover:text-ink"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span>Sign out</span>
      </button>
    </div>
  );
}
