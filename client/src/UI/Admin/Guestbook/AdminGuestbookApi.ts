import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import type { GuestbookEntry } from "@/Types/Portfolio";

export async function fetchAdminGuestbookEntries(): Promise<GuestbookEntry[]> {
  const res = await fetch(ADMIN_CLIENT_ROUTES.apiContent("guestbook"), {
    cache: "no-store",
  });
  const json = (await res.json()) as {
    data?: GuestbookEntry[];
    error?: string;
  };
  if (!res.ok) {
    throw new Error(json.error || "Could not load guestbook notes.");
  }
  return Array.isArray(json.data) ? json.data : [];
}

export async function updateAdminGuestbookEntry(
  id: string,
  payload: Record<string, unknown>
) {
  const res = await fetch(ADMIN_CLIENT_ROUTES.apiContentItem("guestbook", id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json()) as {
    data?: GuestbookEntry;
    message?: string;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(json.error || "Could not update guestbook note.");
  }
  return json;
}

export async function deleteAdminGuestbookEntry(id: string) {
  const res = await fetch(ADMIN_CLIENT_ROUTES.apiContentItem("guestbook", id), {
    method: "DELETE",
  });
  const json = (await res.json()) as { message?: string; error?: string };
  if (!res.ok) {
    throw new Error(json.error || "Could not delete guestbook note.");
  }
  return json;
}
