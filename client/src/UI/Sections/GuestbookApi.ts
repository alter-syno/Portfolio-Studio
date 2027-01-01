import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { compressImageForUpload } from "@/Infrastructure/Media/ImageCompressor";
import {
  GuestbookProfileSettingsSchema,
  GuestbookSubmissionSchema,
} from "@/Validators/CommunityValidator";
import type { GuestbookViewEntry } from "@/UI/Sections/GuestbookFeed";

async function safeParseJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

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
  const json =
    (await safeParseJson<{
      data?: GuestbookProfileData;
      message?: string;
      error?: string;
    }>(res)) ?? {};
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
  for (const originalFile of files) {
    const file = await compressImageForUpload(originalFile);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(PUBLIC_API_ROUTES.guestbookUpload, {
      method: "POST",
      body: formData,
    });
    const json = await safeParseJson<{
      data?: { url: string };
      error?: string;
    }>(res);
    if (!res.ok || !json?.data?.url) {
      if (res.status === 413) {
        throw new Error(
          `"${originalFile.name}" is too large. Please pick a smaller image.`
        );
      }
      throw new Error(
        json?.error ||
          `Could not upload "${originalFile.name}" (${res.status}).`
      );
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
  const json =
    (await safeParseJson<{
      data?: GuestbookViewEntry;
      message?: string;
      error?: string;
      retryAfterSeconds?: number;
    }>(res)) ?? {};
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
  const json =
    (await safeParseJson<{
      data?: GuestbookViewEntry;
      message?: string;
      error?: string;
    }>(res)) ?? {};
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
