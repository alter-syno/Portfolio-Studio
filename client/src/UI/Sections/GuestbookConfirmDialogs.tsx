"use client";

import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";

export function GuestbookConfirmDialogs({
  editOpen,
  deleteOpen,
  signOutOpen,
  settingsOpen,
  busy,
  onConfirmEdit,
  onCancelEdit,
  onConfirmDelete,
  onCancelDelete,
  onConfirmSignOut,
  onCancelSignOut,
  onConfirmSettings,
  onCancelSettings,
}: {
  editOpen: boolean;
  deleteOpen: boolean;
  signOutOpen: boolean;
  settingsOpen: boolean;
  busy: boolean;
  onConfirmEdit: () => void;
  onCancelEdit: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onConfirmSignOut: () => void;
  onCancelSignOut: () => void;
  onConfirmSettings: () => void;
  onCancelSettings: () => void;
}) {
  return (
    <>
      <ConfirmDialog
        open={editOpen}
        title="Save changes to your note?"
        description="Your updated guestbook note will be visible immediately on the community wall."
        confirmLabel="Yes, save changes"
        busy={busy}
        onConfirm={onConfirmEdit}
        onCancel={onCancelEdit}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete your guestbook note?"
        description="This permanently removes your note from the guestbook wall."
        confirmLabel="Yes, delete note"
        destructive
        busy={busy}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />

      <ConfirmDialog
        open={settingsOpen}
        title="Update your guestbook profile?"
        description="Your unique username and optional website will update across all your guestbook notes."
        confirmLabel="Yes, save settings"
        busy={busy}
        onConfirm={onConfirmSettings}
        onCancel={onCancelSettings}
      />

      <ConfirmDialog
        open={signOutOpen}
        title="Sign out of Guestbook?"
        description="You will need to sign in again with Google or GitHub to post, edit, delete, or react to notes."
        confirmLabel="Yes, sign out"
        cancelLabel="Stay signed in"
        busy={busy}
        onConfirm={onConfirmSignOut}
        onCancel={onCancelSignOut}
      />
    </>
  );
}
