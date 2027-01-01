import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";

export async function uploadTeamPhoto(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", "portfolio/admins");
  const uploadRes = await fetch(ADMIN_CLIENT_ROUTES.apiMediaUpload, {
    method: "POST",
    body: fd,
  });
  const uploadData = (await uploadRes.json()) as {
    data?: { url: string };
    error?: string;
  };
  if (!uploadRes.ok || !uploadData.data?.url) {
    throw new Error(
      uploadData.error ||
        "Photo upload failed — please check your Cloudinary API secret in .env."
    );
  }
  return uploadData.data.url;
}

export async function saveTeamMemberRequest(
  editingId: string | null,
  payload: Record<string, unknown>
): Promise<string> {
  const res = await fetch(
    editingId
      ? ADMIN_CLIENT_ROUTES.apiAdminItem(editingId)
      : ADMIN_CLIENT_ROUTES.apiAdmins,
    {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  const data = (await res.json()) as { message?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Could not save team member.");
  }
  return data.message || "Team member saved.";
}

export async function deleteTeamMemberRequest(id: string): Promise<string> {
  const res = await fetch(ADMIN_CLIENT_ROUTES.apiAdminItem(id), {
    method: "DELETE",
  });
  const data = (await res.json()) as { message?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Could not remove team member.");
  }
  return data.message || "Team member removed.";
}
