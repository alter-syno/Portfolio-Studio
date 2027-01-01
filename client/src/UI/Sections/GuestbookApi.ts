import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import {
  GuestbookProfileSettingsSchema,
  GuestbookSubmissionSchema,
} from "@/Validators/CommunityValidator";
import type { GuestbookViewEntry } from "@/UI/Sections/GuestbookFeed";

export interface GuestbookProfileData {
  username: string;
  website: string;
}

export function validateGuestbookProfile(input: GuestbookProfileData) {
  const parsed = GuestbookProfileSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Check your profile settings.",
    };
  }
  return { ok: true as const, data: parsed.data };
}

export async function fetchGuestbookProfile(): Promise<GuestbookProfileData | null> {
  const res = await fetch(PUBLIC_API_ROUTES.guestbookProfile, {
    cache: "no-store",
  });
  const json = (await res.json()) as { data?: GuestbookProfileData | null };
  return json.data ?? null;
}

export async function saveGuestbookProfile(payload: GuestbookProfileData) {
  const res = await fetch(PUBLIC_API_ROUTES.guestbookProfile, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as {
    data?: GuestbookProfileData;
    message?: string;
    error?: string;
  };
  return { ok: res.ok, json };
}

export function validateGuestbookDraft(input: {
  name: string;
  handle: string;
  website: string;
  message: string;
  images: string[];
}) {
  const parsed = GuestbookSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Please check your note.",
    };
  }
  return { ok: true as const, data: parsed.data };
}

export async function fetchGuestbookEntries(): Promise<GuestbookViewEntry[]> {
  const res = await fetch(PUBLIC_API_ROUTES.guestbook, { cache: "no-store" });
  const json = (await res.json()) as { data?: GuestbookViewEntry[] };
  return Array.isArray(json.data) ? json.data : [];
}

export async function uploadGuestbookImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(PUBLIC_API_ROUTES.guestbookUpload, {
      method: "POST",
      body: formData,
    });
    const json = (await res.json()) as {
      data?: { url: string };
      error?: string;
    };
    if (!res.ok || !json.data?.url) {
      throw new Error(json.error || `Failed to upload ${file.name}`);
    }
    urls.push(json.data.url);
  }
  return urls;
}

export async function postGuestbookNote(payload: {
  name: string;
  handle?: string;
  website?: string;
  message: string;
  images: string[];
}) {
  const res = await fetch(PUBLIC_API_ROUTES.guestbook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as {
    data?: GuestbookViewEntry;
    message?: string;
    error?: string;
    retryAfterSeconds?: number;
  };
  return { ok: res.ok, status: res.status, json };
}

export async function putGuestbookNote(
  id: string,
  payload: {
    name: string;
    handle: string;
    website: string;
    message: string;
    images: string[];
  }
) {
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
  return { ok: res.ok, json };
}

export async function deleteGuestbookNote(id: string) {
  const res = await fetch(PUBLIC_API_ROUTES.guestbookItem(id), {
    method: "DELETE",
  });
  const json = (await res.json()) as { message?: string; error?: string };
  return { ok: res.ok, json };
}

export async function reactGuestbookNote(id: string) {
  const res = await fetch(PUBLIC_API_ROUTES.guestbookReact(id), {
    method: "POST",
  });
  const json = (await res.json()) as {
    data?: { id: string; hasReacted: boolean; reactionCount: number };
    error?: string;
  };
  return { ok: res.ok, json };
}

export async function submitGuestbookWithPhotos(
  payload: { name: string; handle?: string; website?: string; message: string },
  files: File[]
) {
  const images = files.length > 0 ? await uploadGuestbookImages(files) : [];
  return postGuestbookNote({ ...payload, images });
}

export async function updateGuestbookWithPhotos(
  id: string,
  payload: { name: string; handle: string; website: string; message: string },
  existingImages: string[],
  pendingFiles: File[]
) {
  const newUrls =
    pendingFiles.length > 0 ? await uploadGuestbookImages(pendingFiles) : [];
  const images = [...existingImages, ...newUrls].slice(0, 5);
  return putGuestbookNote(id, { ...payload, images });
}
