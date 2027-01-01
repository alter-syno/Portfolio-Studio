"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import { GuestbookSubmissionSchema } from "@/Validators/CommunityValidator";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { useToast } from "@/UI/Common/ToastProvider";
import {
  deleteGuestbookNote,
  fetchGuestbookEntries,
  postGuestbookNote,
  putGuestbookNote,
  reactGuestbookNote,
} from "@/UI/Sections/GuestbookApi";
import { GuestbookAuthBanner } from "@/UI/Sections/GuestbookAuthBanner";
import {
  GuestbookFeed,
  type GuestbookViewEntry,
  type PendingEditDraft,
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
  const { pushToast } = useToast();
  const [entries, setEntries] = useState<GuestbookViewEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [handle, setHandle] = useState(initialUser?.handle ?? "");
  const [website, setWebsite] = useState(initialUser?.website ?? "");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [pendingEdit, setPendingEdit] = useState<PendingEditDraft | null>(null);
  const [deletingTarget, setDeletingTarget] =
    useState<GuestbookViewEntry | null>(null);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [dialogBusy, setDialogBusy] = useState(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      setEntries(await fetchGuestbookEntries());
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

    const parsed = GuestbookSubmissionSchema.safeParse({
      name: initialUser.name,
      handle,
      website,
      message,
    });
    if (!parsed.success) {
      pushToast(
        "error",
        parsed.error.issues[0]?.message || "Please check your note."
      );
      return;
    }

    setSubmitting(true);
    try {
      const { ok, status, json } = await postGuestbookNote(parsed.data);
      if (!ok) {
        if (status === 429 && json.retryAfterSeconds) {
          setCooldown(json.retryAfterSeconds);
        }
        pushToast("error", json.error || "Could not post your note.");
        return;
      }
      if (json.data) {
        setEntries((prev) => [json.data!, ...prev]);
        setPage(1);
      } else {
        await loadEntries();
      }
      setMessage("");
      pushToast("success", json.message || "Added to the guestbook!");
    } catch {
      pushToast("error", "Network error while posting your note.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleRequestEdit(draft: PendingEditDraft) {
    const parsed = GuestbookSubmissionSchema.safeParse({
      name: draft.name,
      handle: draft.handle,
      website: draft.website,
      message: draft.message,
    });
    if (!parsed.success) {
      pushToast(
        "error",
        parsed.error.issues[0]?.message || "Please check your edited note."
      );
      return;
    }
    setPendingEdit(draft);
  }

  async function confirmSaveEdit() {
    if (!pendingEdit) return;
    setDialogBusy(true);
    try {
      const { ok, json } = await putGuestbookNote(pendingEdit.id, {
        name: pendingEdit.name,
        handle: pendingEdit.handle,
        website: pendingEdit.website,
        message: pendingEdit.message,
      });
      if (!ok || !json.data) {
        pushToast("error", json.error || "Could not update your note.");
        return;
      }
      setEntries((prev) =>
        prev.map((item) => (item.id === pendingEdit.id ? json.data! : item))
      );
      pendingEdit.onSuccess();
      setPendingEdit(null);
      pushToast("success", json.message || "Your note has been updated.");
    } catch {
      pushToast("error", "Network error while updating your note.");
    } finally {
      setDialogBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deletingTarget) return;
    setDialogBusy(true);
    try {
      const { ok, json } = await deleteGuestbookNote(deletingTarget.id);
      if (!ok) {
        pushToast("error", json.error || "Could not delete your note.");
        return;
      }
      setEntries((prev) =>
        prev.filter((item) => item.id !== deletingTarget.id)
      );
      setDeletingTarget(null);
      pushToast("success", json.message || "Your note has been deleted.");
    } catch {
      pushToast("error", "Network error while deleting your note.");
    } finally {
      setDialogBusy(false);
    }
  }

  async function confirmSignOut() {
    setDialogBusy(true);
    await signOut({ callbackUrl: "/guestbook" });
  }

  async function handleToggleReaction(id: string) {
    if (!initialUser) {
      pushToast("info", "Sign in with Google or GitHub to react to notes.");
      return;
    }
    try {
      const { ok, json } = await reactGuestbookNote(id);
      if (!ok || !json.data) {
        pushToast("error", json.error || "Could not update reaction.");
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
      pushToast("error", "Network error while updating reaction.");
    }
  }

  return (
    <div className="relative z-[2] space-y-8">
      <div className="grid grid-cols-1 items-stretch gap-5 min-[861px]:grid-cols-[310px_minmax(0,1fr)]">
        <GuestbookAuthBanner
          user={initialUser}
          githubEnabled={githubEnabled}
          onRequestSignOut={() => setSignOutConfirmOpen(true)}
        />
        <GuestbookFormCard
          signedIn={Boolean(initialUser)}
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
      </div>

      <GuestbookFeed
        entries={entries}
        loading={loading}
        signedIn={Boolean(initialUser)}
        page={page}
        pageSize={NOTES_PER_PAGE}
        onPageChange={setPage}
        onRequestSaveEdit={handleRequestEdit}
        onRequestDelete={setDeletingTarget}
        onToggleReaction={handleToggleReaction}
      />

      <ConfirmDialog
        open={Boolean(pendingEdit)}
        title="Save changes to your note?"
        description="Your updated guestbook note will be visible immediately on the community wall."
        confirmLabel="Yes, save changes"
        busy={dialogBusy}
        onConfirm={() => void confirmSaveEdit()}
        onCancel={() => setPendingEdit(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        title="Delete your guestbook note?"
        description="This permanently removes your note from the guestbook wall."
        confirmLabel="Yes, delete note"
        destructive
        busy={dialogBusy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeletingTarget(null)}
      />

      <ConfirmDialog
        open={signOutConfirmOpen}
        title="Sign out of Guestbook?"
        description="You will need to sign in again with Google or GitHub to post, edit, delete, or react to notes."
        confirmLabel="Yes, sign out"
        cancelLabel="Stay signed in"
        busy={dialogBusy}
        onConfirm={() => void confirmSignOut()}
        onCancel={() => setSignOutConfirmOpen(false)}
      />
    </div>
  );
}
