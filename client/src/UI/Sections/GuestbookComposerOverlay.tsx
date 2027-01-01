"use client";

import type { FormEvent } from "react";
import { MessageSquarePlus } from "lucide-react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import { FloatingOverlay } from "@/UI/Common/FloatingOverlay";
import { GuestbookAuthBanner } from "@/UI/Sections/GuestbookAuthBanner";
import { GuestbookFormCard } from "@/UI/Sections/GuestbookFormCard";
import type { PendingGuestbookPhoto } from "@/UI/Sections/GuestbookImagePicker";
import { GuestbookSettingsForm } from "@/UI/Sections/GuestbookSettingsForm";

export function GuestbookComposerOverlay({
  open,
  closeOnEscape,
  user,
  githubEnabled,
  username,
  website,
  settingsOpen,
  savingSettings,
  message,
  pendingPhotos,
  submitting,
  cooldown,
  onToggle,
  onClose,
  onToggleSettings,
  onRequestSignOut,
  onUsernameChange,
  onWebsiteChange,
  onMessageChange,
  onAddPhotos,
  onRemovePhoto,
  onPhotoError,
  onSubmitNote,
  onSubmitSettings,
}: {
  open: boolean;
  closeOnEscape: boolean;
  user: GuestbookSessionUser | null;
  githubEnabled: boolean;
  username: string;
  website: string;
  settingsOpen: boolean;
  savingSettings: boolean;
  message: string;
  pendingPhotos: PendingGuestbookPhoto[];
  submitting: boolean;
  cooldown: number;
  onToggle: () => void;
  onClose: () => void;
  onToggleSettings: () => void;
  onRequestSignOut: () => void;
  onUsernameChange: (v: string) => void;
  onWebsiteChange: (v: string) => void;
  onMessageChange: (v: string) => void;
  onAddPhotos: (items: PendingGuestbookPhoto[]) => void;
  onRemovePhoto: (id: string) => void;
  onPhotoError: (msg: string) => void;
  onSubmitNote: (e: FormEvent) => void;
  onSubmitSettings: (e: FormEvent) => void;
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
            username={username}
            settingsOpen={settingsOpen}
            githubEnabled={githubEnabled}
            onToggleSettings={onToggleSettings}
            onRequestSignOut={onRequestSignOut}
          />
          {settingsOpen ? (
            <GuestbookSettingsForm
              username={username}
              website={website}
              saving={savingSettings}
              onUsernameChange={onUsernameChange}
              onWebsiteChange={onWebsiteChange}
              onBack={onToggleSettings}
              onSubmit={onSubmitSettings}
            />
          ) : (
            <GuestbookFormCard
              message={message}
              pendingPhotos={pendingPhotos}
              submitting={submitting}
              cooldown={cooldown}
              onMessageChange={onMessageChange}
              onAddPhotos={onAddPhotos}
              onRemovePhoto={onRemovePhoto}
              onPhotoError={onPhotoError}
              onSubmit={onSubmitNote}
            />
          )}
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
