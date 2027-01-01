"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { GuestbookSessionUser } from "@/Auth/NextAuthConfig";
import {
  fetchGuestbookProfile,
  saveGuestbookProfile,
  validateGuestbookProfile,
} from "@/UI/Sections/GuestbookApi";

export function useGuestbookProfile({
  initialUser,
  onSaved,
  pushToast,
}: {
  initialUser: GuestbookSessionUser | null;
  onSaved: () => Promise<void>;
  pushToast: (kind: "success" | "error" | "info", msg: string) => void;
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [username, setUsername] = useState(
    (initialUser?.handle ?? "").replace(/^@+/, "")
  );
  const [website, setWebsite] = useState(initialUser?.website ?? "");
  const [pendingSettings, setPendingSettings] = useState<{
    username: string;
    website: string;
  } | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (!initialUser) return;
    void fetchGuestbookProfile()
      .then((profile) => {
        if (!profile) return;
        setUsername(profile.username);
        setWebsite(profile.website ?? "");
      })
      .catch(() => null);
  }, [initialUser]);

  function requestSaveSettings(e: FormEvent) {
    e.preventDefault();
    const checked = validateGuestbookProfile({ username, website });
    if (!checked.ok) {
      pushToast("error", checked.error);
      return;
    }
    setPendingSettings({
      username: checked.data.username,
      website: checked.data.website ?? "",
    });
  }

  async function confirmSaveSettings() {
    if (!pendingSettings) return;
    setSavingSettings(true);
    try {
      const { ok, json } = await saveGuestbookProfile(pendingSettings);
      if (!ok || !json.data) {
        pushToast("error", json.error || "Could not update profile settings.");
        return;
      }
      setUsername(json.data.username);
      setWebsite(json.data.website);
      setPendingSettings(null);
      setSettingsOpen(false);
      pushToast("success", json.message || "Profile settings saved.");
      await onSaved();
    } catch {
      pushToast("error", "Network error while saving settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  return {
    settingsOpen,
    setSettingsOpen,
    username,
    setUsername,
    website,
    setWebsite,
    pendingSettings,
    setPendingSettings,
    savingSettings,
    requestSaveSettings,
    confirmSaveSettings,
  };
}
