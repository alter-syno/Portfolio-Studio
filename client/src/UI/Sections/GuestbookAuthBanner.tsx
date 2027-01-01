"use client";

import { signIn, signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import { SocialIcon } from "@/UI/Decorations/Icons";

export function GuestbookAuthBanner({
  user,
  githubEnabled,
}: {
  user: GuestbookSessionUser | null;
  githubEnabled: boolean;
}) {
  if (!user) {
    return (
      <div className="rounded-[2px] border border-ink bg-paper-card p-6 shadow-[6px_8px_0_var(--ink)]">
        <div className="space-y-2">
          <h2 className="m-0 font-serif text-[1.3rem] font-normal text-ink">
            Sign in to leave a note
          </h2>
          <p className="m-0 font-mono text-[0.78rem] leading-relaxed text-ink-soft">
            Sign in with your account so you can post, edit, or delete your own
            notes and react to others—zero spam, no passwords to remember.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void signIn("google", { callbackUrl: "/guestbook" })}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-[2px] border border-ink bg-ink px-4 py-2.5 font-mono text-[0.8rem] text-paper transition-opacity hover:opacity-90"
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
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-[2px] border border-ink bg-paper px-4 py-2.5 font-mono text-[0.8rem] text-ink transition-colors hover:bg-paper-deep"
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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-paper-deep/70 px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        {user.image ? (
          <img
            src={user.image}
            alt={user.name}
            referrerPolicy="no-referrer"
            className="h-7 w-7 shrink-0 rounded-full border border-rule object-cover"
          />
        ) : (
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-ink bg-ink font-mono text-[0.7rem] text-paper">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 font-mono text-[0.74rem]">
          <span className="text-ink-muted">Signed in as </span>
          <strong className="text-ink">{user.name}</strong>
          <span className="ml-1.5 rounded-[2px] border border-rule bg-paper px-1.5 py-0.5 text-[0.62rem] uppercase text-ink-muted">
            {user.provider}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => void signOut({ callbackUrl: "/guestbook" })}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-ink-soft transition-colors hover:border-ink hover:text-ink"
      >
        <LogOut className="h-3 w-3" />
        <span>Sign out</span>
      </button>
    </div>
  );
}
