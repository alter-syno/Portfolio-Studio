"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import {
  CreateAdminSchema,
  UpdateAdminSchema,
} from "@/Validators/AuthValidator";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { useToast } from "@/UI/Common/ToastProvider";
import { AdminCardsSkeleton } from "@/UI/Skeletons/AdminSkeletons";
import type { AdminRoleItem, AdminRow } from "@/UI/Admin/Team/TeamTypes";
import {
  deleteTeamMemberRequest,
  saveTeamMemberRequest,
  uploadTeamPhoto,
} from "@/UI/Admin/Team/TeamMemberApi";
import { TeamMembersList } from "@/UI/Admin/Team/TeamMembersList";
import {
  type TeamMemberFormState,
  TeamMemberModal,
} from "@/UI/Admin/Team/TeamMemberModal";

const PAGE_SIZE = 4;
const EMPTY_FORM: TeamMemberFormState = {
  username: "",
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  roleId: "",
  profilePhoto: "",
  isActive: true,
};

export function AdminUsersPanel({
  currentAdminId,
}: {
  currentAdminId: string;
}) {
  const { pushToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [roles, setRoles] = useState<AdminRoleItem[]>([]);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminRow | null>(null);
  const [form, setForm] = useState<TeamMemberFormState>(EMPTY_FORM);
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    destructive: boolean;
    action: () => Promise<void>;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(ADMIN_CLIENT_ROUTES.apiAdmins, {
        cache: "no-store",
      });
      const payload = (await res.json()) as {
        data?: { admins: AdminRow[]; roles: AdminRoleItem[] };
        error?: string;
      };
      if (!res.ok || !payload.data) {
        pushToast("error", payload.error || "Could not load team members.");
        return;
      }
      setAdmins(payload.data.admins);
      setRoles(payload.data.roles);
    } catch {
      pushToast("error", "Could not reach the server to load team members.");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function clearPendingPhoto() {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPendingPhotoFile(null);
    setPhotoPreviewUrl(null);
  }

  function openCreate() {
    clearPendingPhoto();
    setEditing(null);
    setForm({ ...EMPTY_FORM, roleId: roles[0]?.id ?? "" });
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(admin: AdminRow) {
    clearPendingPhoto();
    setEditing(admin);
    setForm({
      username: admin.username,
      name: admin.name,
      email: admin.email,
      password: "",
      confirmPassword: "",
      roleId: admin.roleId,
      profilePhoto: admin.profilePhoto ?? "",
      isActive: admin.isActive,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function handlePhotoPick(file: File) {
    if (!file.type.startsWith("image/")) {
      pushToast("error", "Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      pushToast("error", "Photo must be 5 MB or smaller.");
      return;
    }
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPendingPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
    pushToast("info", "Photo preview ready — it will upload when you save.");
  }

  function requestSave() {
    setFormError(null);
    const parsed = editing
      ? UpdateAdminSchema.safeParse(form)
      : CreateAdminSchema.safeParse(form);

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const msg = `${first.path.join(" › ")}: ${first.message}`;
      setFormError(msg);
      pushToast("error", msg);
      return;
    }

    setConfirmState({
      open: true,
      title: editing
        ? `Save changes for ${editing.name}?`
        : `Add ${form.name} to your team?`,
      description: editing
        ? "This will update this team member's access level, profile, or password."
        : "This person will be able to sign in to Portfolio Studio with their assigned role.",
      destructive: false,
      action: async () => {
        const finalPhotoUrl = pendingPhotoFile
          ? await uploadTeamPhoto(pendingPhotoFile)
          : parsed.data.profilePhoto || "";
        const message = await saveTeamMemberRequest(editing?.id ?? null, {
          ...parsed.data,
          profilePhoto: finalPhotoUrl,
        });
        pushToast("success", message);
        clearPendingPhoto();
        setFormOpen(false);
        await loadData();
      },
    });
  }

  function requestDelete(admin: AdminRow) {
    setConfirmState({
      open: true,
      title: `Remove ${admin.name}?`,
      description:
        "This immediately revokes their access to Portfolio Studio and removes their account.",
      destructive: true,
      action: async () => {
        const message = await deleteTeamMemberRequest(admin.id);
        pushToast("success", message);
        await loadData();
      },
    });
  }

  async function executeConfirm() {
    if (!confirmState) return;
    setBusy(true);
    try {
      await confirmState.action();
      setConfirmState(null);
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fade-up space-y-4" style={{ ["--step" as string]: 1 }}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-paper-card/95 px-4 py-3">
        <div>
          <h2 className="m-0 font-serif text-[1.35rem] leading-tight font-normal text-ink">
            Team Members &amp; Roles
          </h2>
          <p className="mt-0.5 mb-0 font-mono text-[0.72rem] text-ink-muted">
            Manage who can sign in and edit your portfolio · {admins.length}{" "}
            {admins.length === 1 ? "member" : "members"}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-ink bg-ink px-3 py-1.5 font-mono text-[0.74rem] text-paper hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Team Member
        </button>
      </div>

      {loading ? (
        <AdminCardsSkeleton count={2} />
      ) : (
        <TeamMembersList
          admins={admins}
          currentAdminId={currentAdminId}
          page={page}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
          onEdit={openEdit}
          onDelete={requestDelete}
        />
      )}

      <TeamMemberModal
        open={formOpen}
        editing={editing}
        isProtectedAccount={Boolean(
          editing && (editing.id === currentAdminId || editing.isSeededPrimary)
        )}
        roles={roles}
        form={form}
        photoPreviewUrl={photoPreviewUrl}
        formError={formError}
        onChange={setForm}
        onPhotoPick={handlePhotoPick}
        onClose={() => {
          clearPendingPhoto();
          setFormOpen(false);
        }}
        onSave={requestSave}
      />

      <ConfirmDialog
        open={Boolean(confirmState?.open)}
        title={confirmState?.title ?? ""}
        description={confirmState?.description ?? ""}
        destructive={confirmState?.destructive}
        busy={busy}
        onConfirm={() => void executeConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
