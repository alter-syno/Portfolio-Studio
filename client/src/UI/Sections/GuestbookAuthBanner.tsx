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
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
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
