"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import { ImageLightboxModal } from "@/UI/Common/ImageLightboxModal";
import { useToast } from "@/UI/Common/ToastProvider";
import {
  deleteGuestbookNote,
  fetchGuestbookEntries,
  reactGuestbookNote,
  submitGuestbookWithPhotos,
  updateGuestbookWithPhotos,
  validateGuestbookDraft,
} from "@/UI/Sections/GuestbookApi";
import { GuestbookComposerOverlay } from "@/UI/Sections/GuestbookComposerOverlay";
import { GuestbookConfirmDialogs } from "@/UI/Sections/GuestbookConfirmDialogs";
import {
  GuestbookFeed,
  type GuestbookViewEntry,
  type PendingEditDraft,
} from "@/UI/Sections/GuestbookFeed";
import type { PendingGuestbookPhoto } from "@/UI/Sections/GuestbookImagePicker";
import { GuestbookWallHeader } from "@/UI/Sections/GuestbookWallHeader";
import { useGuestbookProfile } from "@/UI/Sections/useGuestbookProfile";

const NOTES_PER_PAGE = 4;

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
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [pendingPhotos, setPendingPhotos] = useState<PendingGuestbookPhoto[]>(
    []
  );
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [pendingEdit, setPendingEdit] = useState<PendingEditDraft | null>(null);
  const [deletingTarget, setDeletingTarget] =
    useState<GuestbookViewEntry | null>(null);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [dialogBusy, setDialogBusy] = useState(false);
  const [lightbox, setLightbox] = useState<{
    images: string[];
    index: number;
  } | null>(null);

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

  const profile = useGuestbookProfile({
    initialUser,
    onSaved: loadEntries,
    pushToast,
  });

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(
      () => setCooldown((prev) => (prev <= 1 ? 0 : prev - 1)),
      1000
    );
    return () => window.clearInterval(id);
  }, [cooldown]);

  async function handleSubmitNote(e: FormEvent) {
    e.preventDefault();
    if (!initialUser || cooldown > 0 || submitting) return;
    const checked = validateGuestbookDraft({
      name: initialUser.name,
      handle: profile.username ? `@${profile.username}` : "",
      website: profile.website,
      message,
      images: [],
    });
    if (!checked.ok) {
      pushToast("error", checked.error);
      return;
    }
    setSubmitting(true);
    try {
      const { ok, status, json } = await submitGuestbookWithPhotos(
        checked.data,
        pendingPhotos.map((p) => p.file)
      );
      if (!ok) {
        if (status === 429 && json.retryAfterSeconds)
          setCooldown(json.retryAfterSeconds);
        pushToast("error", json.error || "Could not post your note.");
        return;
      }
      if (json.data) {
        setEntries((prev) => [json.data!, ...prev]);
        setPage(1);
      } else {
        await loadEntries();
      }
      pendingPhotos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPendingPhotos([]);
      setMessage("");
      setOverlayOpen(false);
      pushToast("success", json.message || "Added to the guestbook!");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleRequestEdit(draft: PendingEditDraft) {
    const checked = validateGuestbookDraft({
      name: draft.name,
      handle: draft.handle,
      website: draft.website,
      message: draft.message,
      images: draft.existingImages,
    });
    if (!checked.ok) {
      pushToast("error", checked.error);
      return;
    }
    setPendingEdit(draft);
  }

  async function confirmSaveEdit() {
    if (!pendingEdit) return;
    setDialogBusy(true);
    try {
      const { ok, json } = await updateGuestbookWithPhotos(
        pendingEdit.id,
        pendingEdit,
        pendingEdit.existingImages,
        pendingEdit.pendingFiles
      );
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
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Network error.");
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

  async function handleToggleReaction(id: string) {
    if (!initialUser) {
      setOverlayOpen(true);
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
        prev.map((item) => (item.id === id ? { ...item, ...json.data! } : item))
      );
    } catch {
      pushToast("error", "Network error while updating reaction.");
    }
  }

  const anyModalOpen = Boolean(
    pendingEdit ||
    deletingTarget ||
    profile.pendingSettings ||
    signOutConfirmOpen ||
    lightbox
  );

  function removePendingPhoto(id: string) {
    setPendingPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  return (
    <div className="relative z-[2] space-y-6">
      <GuestbookWallHeader
        loading={loading}
        count={entries.length}
        signedIn={Boolean(initialUser)}
        onOpenComposer={() => {
          profile.setSettingsOpen(false);
          setOverlayOpen(true);
        }}
      />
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
        onOpenLightbox={(images, index) => setLightbox({ images, index })}
        onPhotoError={(msg) => pushToast("error", msg)}
      />
      <GuestbookComposerOverlay
        open={overlayOpen}
        closeOnEscape={!anyModalOpen}
        user={initialUser}
        githubEnabled={githubEnabled}
        username={profile.username}
        website={profile.website}
        settingsOpen={profile.settingsOpen}
        savingSettings={profile.savingSettings}
        message={message}
        pendingPhotos={pendingPhotos}
        submitting={submitting}
        cooldown={cooldown}
        onToggle={() => setOverlayOpen((prev) => !prev)}
        onClose={() => setOverlayOpen(false)}
        onToggleSettings={() => profile.setSettingsOpen((prev) => !prev)}
        onRequestSignOut={() => setSignOutConfirmOpen(true)}
        onUsernameChange={profile.setUsername}
        onWebsiteChange={profile.setWebsite}
        onMessageChange={setMessage}
        onAddPhotos={(items) => setPendingPhotos((prev) => [...prev, ...items])}
        onRemovePhoto={removePendingPhoto}
        onPhotoError={(msg) => pushToast("error", msg)}
        onSubmitNote={(e) => void handleSubmitNote(e)}
        onSubmitSettings={profile.requestSaveSettings}
      />
      <ImageLightboxModal
        open={Boolean(lightbox)}
        images={lightbox?.images ?? []}
        initialIndex={lightbox?.index ?? 0}
        onClose={() => setLightbox(null)}
      />
      <GuestbookConfirmDialogs
        editOpen={Boolean(pendingEdit)}
        deleteOpen={Boolean(deletingTarget)}
        settingsOpen={Boolean(profile.pendingSettings)}
        signOutOpen={signOutConfirmOpen}
        busy={dialogBusy || profile.savingSettings}
        onConfirmEdit={() => void confirmSaveEdit()}
        onCancelEdit={() => setPendingEdit(null)}
        onConfirmDelete={() => void confirmDelete()}
        onCancelDelete={() => setDeletingTarget(null)}
        onConfirmSettings={() => void profile.confirmSaveSettings()}
        onCancelSettings={() => profile.setPendingSettings(null)}
        onConfirmSignOut={() => {
          setDialogBusy(true);
          void signOut({ callbackUrl: "/guestbook" });
        }}
        onCancelSignOut={() => setSignOutConfirmOpen(false)}
      />
    </div>
  );
}
