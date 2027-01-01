"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Clock } from "lucide-react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { GuestbookSubmissionSchema } from "@/Validators/CommunityValidator";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { GuestbookAuthBanner } from "@/UI/Sections/GuestbookAuthBanner";
import {
  GuestbookFeed,
  type GuestbookViewEntry,
} from "@/UI/Sections/GuestbookFeed";
import { GuestbookFormCard } from "@/UI/Sections/GuestbookFormCard";

const NOTES_PER_PAGE = 6;

export function GuestbookClient({
  initialUser,
  githubEnabled,
}: {
  initialUser: GuestbookSessionUser | null;
  githubEnabled: boolean;
}) {
  const [entries, setEntries] = useState<GuestbookViewEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [handle, setHandle] = useState(initialUser?.handle ?? "");
  const [website, setWebsite] = useState(initialUser?.website ?? "");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [deletingTarget, setDeletingTarget] =
    useState<GuestbookViewEntry | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.guestbook, {
        cache: "no-store",
      });
      const json = (await res.json()) as { data?: GuestbookViewEntry[] };
      setEntries(Array.isArray(json.data) ? json.data : []);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!initialUser || cooldown > 0 || submitting) return;
    setError(null);
    setSuccess(null);

    const parsed = GuestbookSubmissionSchema.safeParse({
      name: initialUser.name,
      handle,
      website,
      message,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your note.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.guestbook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json()) as {
        data?: GuestbookViewEntry;
        message?: string;
        error?: string;
        retryAfterSeconds?: number;
      };
      if (!res.ok) {
        if (res.status === 429 && json.retryAfterSeconds) {
          setCooldown(json.retryAfterSeconds);
        }
        setError(json.error || "Could not post your note. Please try again.");
        return;
      }

      if (json.data) {
        setEntries((prev) => [json.data!, ...prev]);
        setPage(1);
      } else {
        await loadEntries();
      }
      setMessage("");
      setSuccess(json.message || "Your note has been added to the guestbook!");
    } catch {
      setError("Network error while posting your note. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveEdit(
    id: string,
    payload: { name: string; handle: string; website: string; message: string }
  ): Promise<boolean> {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.guestbookItem(id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        data?: GuestbookViewEntry;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error || "Could not update your note.");
        return false;
      }
      setEntries((prev) =>
        prev.map((item) => (item.id === id ? json.data! : item))
      );
      setSuccess(json.message || "Your note has been updated.");
      return true;
    } catch {
      setError("Network error while updating your note.");
      return false;
    }
  }

  async function confirmDelete() {
    if (!deletingTarget) return;
    setDeletingBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(
        PUBLIC_API_ROUTES.guestbookItem(deletingTarget.id),
        { method: "DELETE" }
      );
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error || "Could not delete your note.");
        return;
      }
      setEntries((prev) =>
        prev.filter((item) => item.id !== deletingTarget.id)
      );
      setSuccess(json.message || "Your note has been deleted.");
      setDeletingTarget(null);
    } catch {
      setError("Network error while deleting your note.");
    } finally {
      setDeletingBusy(false);
    }
  }

  async function handleToggleReaction(id: string) {
    if (!initialUser) {
      setError("Sign in with Google or GitHub above to react to notes.");
      return;
    }
    setError(null);
    try {
      const res = await fetch(PUBLIC_API_ROUTES.guestbookReact(id), {
        method: "POST",
      });
      const json = (await res.json()) as {
        data?: { id: string; hasReacted: boolean; reactionCount: number };
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error || "Could not update reaction.");
        return;
      }
      setEntries((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                hasReacted: json.data!.hasReacted,
                reactionCount: json.data!.reactionCount,
              }
            : item
        )
      );
    } catch {
      setError("Network error while updating reaction.");
    }
  }

  return (
    <div className="relative z-[2] space-y-8">
      <GuestbookAuthBanner user={initialUser} githubEnabled={githubEnabled} />

      {initialUser ? (
        <GuestbookFormCard
          entryCount={entries.length}
          handle={handle}
          website={website}
          message={message}
          submitting={submitting}
          cooldown={cooldown}
          onHandleChange={setHandle}
          onWebsiteChange={setWebsite}
          onMessageChange={setMessage}
          onSubmit={(e) => void handleSubmit(e)}
        />
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[2px] border border-maroon bg-maroon/10 px-3.5 py-2.5 font-mono text-[0.76rem] text-maroon"
        >
          {cooldown > 0 ? <Clock className="h-3.5 w-3.5 shrink-0" /> : null}
          <span>
            {error}
            {cooldown > 0 ? ` (${cooldown}s)` : ""}
          </span>
        </div>
      ) : null}

      {success ? (
        <div
          role="status"
          className="rounded-[2px] border border-forest bg-forest/10 px-3.5 py-2.5 font-mono text-[0.76rem] text-forest"
        >
          {success}
        </div>
      ) : null}

      <GuestbookFeed
        entries={entries}
        loading={loading}
        signedIn={Boolean(initialUser)}
        page={page}
        pageSize={NOTES_PER_PAGE}
        onPageChange={setPage}
        onSaveEdit={handleSaveEdit}
        onRequestDelete={setDeletingTarget}
        onToggleReaction={handleToggleReaction}
      />

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        title="Delete your guestbook note?"
        description="This permanently removes your note from the guestbook wall."
        confirmLabel="Yes, delete note"
        destructive
        busy={deletingBusy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeletingTarget(null)}
      />
    </div>
  );
}
