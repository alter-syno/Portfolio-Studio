"use client";

import type { FormEvent } from "react";
import { MessageSquarePlus } from "lucide-react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import { FloatingOverlay } from "@/UI/Common/FloatingOverlay";
import { GuestbookAuthBanner } from "@/UI/Sections/GuestbookAuthBanner";
import { GuestbookFormCard } from "@/UI/Sections/GuestbookFormCard";
import type { PendingGuestbookPhoto } from "@/UI/Sections/GuestbookImagePicker";

export function GuestbookComposerOverlay({
  open,
  closeOnEscape,
  user,
  githubEnabled,
  handle,
  website,
  message,
  pendingPhotos,
  submitting,
  cooldown,
  onToggle,
  onClose,
  onRequestSignOut,
  onHandleChange,
  onWebsiteChange,
  onMessageChange,
  onAddPhotos,
  onRemovePhoto,
  onPhotoError,
  onSubmit,
}: {
  open: boolean;
  closeOnEscape: boolean;
  user: GuestbookSessionUser | null;
  githubEnabled: boolean;
  handle: string;
  website: string;
  message: string;
  pendingPhotos: PendingGuestbookPhoto[];
  submitting: boolean;
  cooldown: number;
  onToggle: () => void;
  onClose: () => void;
  onRequestSignOut: () => void;
  onHandleChange: (v: string) => void;
  onWebsiteChange: (v: string) => void;
  onMessageChange: (v: string) => void;
  onAddPhotos: (items: PendingGuestbookPhoto[]) => void;
  onRemovePhoto: (id: string) => void;
  onPhotoError: (msg: string) => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <FloatingOverlay
      open={open}
      onToggle={onToggle}
      onClose={onClose}
      closeOnEscape={closeOnEscape}
      triggerLabel={user ? "Leave a guestbook note" : "Sign in to leave a note"}
      closeLabel="Close guestbook composer"
      triggerIcon={<MessageSquarePlus className="h-5 w-5" />}
    >
      {user ? (
        <div>
          <GuestbookAuthBanner
            user={user}
            githubEnabled={githubEnabled}
            onRequestSignOut={onRequestSignOut}
          />
          <GuestbookFormCard
            handle={handle}
            website={website}
            message={message}
            pendingPhotos={pendingPhotos}
            submitting={submitting}
            cooldown={cooldown}
            onHandleChange={onHandleChange}
            onWebsiteChange={onWebsiteChange}
            onMessageChange={onMessageChange}
            onAddPhotos={onAddPhotos}
            onRemovePhoto={onRemovePhoto}
            onPhotoError={onPhotoError}
            onSubmit={onSubmit}
          />
        </div>
      ) : (
        <GuestbookAuthBanner
          user={null}
          githubEnabled={githubEnabled}
          onRequestSignOut={onRequestSignOut}
        />
      )}
    </FloatingOverlay>
  );
}
