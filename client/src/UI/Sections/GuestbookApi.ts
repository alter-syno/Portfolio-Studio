import { PUBLIC_API_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import type { GuestbookViewEntry } from "@/UI/Sections/GuestbookFeed";

export async function fetchGuestbookEntries(): Promise<GuestbookViewEntry[]> {
  const res = await fetch(PUBLIC_API_ROUTES.guestbook, { cache: "no-store" });
  const json = (await res.json()) as { data?: GuestbookViewEntry[] };
  return Array.isArray(json.data) ? json.data : [];
}

export async function postGuestbookNote(payload: {
  name: string;
  handle?: string;
  website?: string;
  message: string;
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
  payload: { name: string; handle: string; website: string; message: string }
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
