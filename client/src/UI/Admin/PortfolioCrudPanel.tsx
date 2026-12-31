"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ADMIN_CLIENT_ROUTES,
  type PortfolioResourceKey,
} from "@/Infrastructure/Routes/RouteRegistry";
import { RESOURCE_VALIDATORS } from "@/Validators/PortfolioValidator";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { useToast } from "@/UI/Common/ToastProvider";
import { AdminTableSkeleton } from "@/UI/Skeletons/AdminSkeletons";
import type { FormRecord } from "@/UI/Admin/Forms/FormPrimitives";
import {
  PendingMediaProvider,
  applyUploadedUrlsToRecord,
  usePendingMedia,
} from "@/UI/Admin/Forms/PendingMediaContext";
import {
  DEFAULT_TEMPLATES,
  getRecordPrimaryLabel,
} from "@/UI/Admin/Crud/ResourceDefaults";
import { CrudToolbar } from "@/UI/Admin/Crud/CrudToolbar";
import { PortfolioListRows } from "@/UI/Admin/Crud/PortfolioListRows";
import { PortfolioEditorModal } from "@/UI/Admin/Crud/PortfolioEditorModal";

interface PortfolioCrudPanelProps {
  resource: PortfolioResourceKey;
  label: string;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

const PAGE_SIZE = 6;
type RecordRow = FormRecord & { id?: string };

export function PortfolioCrudPanel(props: PortfolioCrudPanelProps) {
  return (
    <PendingMediaProvider>
      <PortfolioCrudPanelInner {...props} />
    </PendingMediaProvider>
  );
}

function PortfolioCrudPanelInner({
  resource,
  label,
  canCreate,
  canUpdate,
  canDelete,
}: PortfolioCrudPanelProps) {
  const { pushToast } = useToast();
  const pendingMedia = usePendingMedia();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [formValue, setFormValue] = useState<FormRecord>(
    DEFAULT_TEMPLATES[resource]
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    destructive: boolean;
    action: () => Promise<void>;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const isSingleton = resource === "profile";

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(ADMIN_CLIENT_ROUTES.apiContent(resource), {
        cache: "no-store",
      });
      const payload = (await res.json()) as { data?: unknown; error?: string };
      if (!res.ok) {
        pushToast("error", payload.error || `Could not load ${label}.`);
        setRecords([]);
        return;
      }
      if (isSingleton) {
        setRecords(payload.data ? [payload.data as RecordRow] : []);
      } else {
        setRecords(
          Array.isArray(payload.data) ? (payload.data as RecordRow[]) : []
        );
      }
    } catch {
      pushToast("error", `Could not reach the server to load ${label}.`);
    } finally {
      setLoading(false);
    }
  }, [isSingleton, label, pushToast, resource]);

  useEffect(() => {
    setEditorOpen(false);
    setEditingId(null);
    setValidationError(null);
    setPage(1);
    void fetchRecords();
  }, [fetchRecords]);

  function openCreate() {
    pendingMedia?.clearAll();
    setEditingId(null);
    setFormValue(structuredClone(DEFAULT_TEMPLATES[resource]));
    setValidationError(null);
    setEditorOpen(true);
  }

  function openEdit(item: RecordRow) {
    pendingMedia?.clearAll();
    const clean = { ...item };
    delete clean.updatedAt;
    delete clean.ownerAdminId;
    delete clean.updatedByAdminId;
    delete clean.profileId;
    setEditingId(String(item.id ?? "primary"));
    setFormValue(structuredClone(clean));
    setValidationError(null);
    setEditorOpen(true);
  }

  function closeEditor() {
    pendingMedia?.clearAll();
    setEditorOpen(false);
  }

  function requestSave() {
    setValidationError(null);
    const zodResult = RESOURCE_VALIDATORS[resource].safeParse(formValue);
    if (!zodResult.success) {
      const first = zodResult.error.issues[0];
      const msg = `${first.path.join(" › ") || "Field"}: ${first.message}`;
      setValidationError(msg);
      pushToast("error", msg);
      return;
    }

    const isUpdate = isSingleton || editingId !== null;
    setConfirmState({
      open: true,
      title: isUpdate ? `Save changes to ${label}?` : `Add to ${label}?`,
      description: isUpdate
        ? "Your changes will be saved and shown on your live website right away."
        : "This new item will be published to your website.",
      destructive: false,
      action: async () => {
        let finalPayload = zodResult.data as Record<string, unknown>;
        if (pendingMedia?.hasPending) {
          const uploadedMap = await pendingMedia.uploadAllPending();
          finalPayload = applyUploadedUrlsToRecord(finalPayload, uploadedMap);
        }

        const endpoint = isSingleton
          ? ADMIN_CLIENT_ROUTES.apiContent(resource)
          : isUpdate && editingId
            ? ADMIN_CLIENT_ROUTES.apiContentItem(resource, editingId)
            : ADMIN_CLIENT_ROUTES.apiContent(resource);

        const res = await fetch(endpoint, {
          method: isUpdate ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(finalPayload),
        });
        const payload = (await res.json()) as {
          message?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(payload.error || "Could not save changes.");
        }
        pushToast("success", payload.message || `${label} saved.`);
        setEditorOpen(false);
        setEditingId(null);
        await fetchRecords();
      },
    });
  }

  function requestDelete(item: RecordRow) {
    const id = String(item.id ?? "");
    const title = getRecordPrimaryLabel(item);
    setConfirmState({
      open: true,
      title: `Delete "${title}"?`,
      description:
        "This permanently removes this item from your website and cannot be undone.",
      destructive: true,
      action: async () => {
        const res = await fetch(
          ADMIN_CLIENT_ROUTES.apiContentItem(resource, id),
          { method: "DELETE" }
        );
        const payload = (await res.json()) as {
          message?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(payload.error || "Could not delete item.");
        }
        pushToast("success", payload.message || "Item removed.");
        await fetchRecords();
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
      <CrudToolbar
        label={label}
        count={records.length}
        showCreate={!isSingleton && canCreate}
        onRefresh={() => void fetchRecords()}
        onCreate={openCreate}
      />

      {loading ? (
        <AdminTableSkeleton rows={isSingleton ? 1 : 5} />
      ) : records.length === 0 ? (
        <div className="rounded-[2px] border border-rule bg-paper-card/95 p-8 text-center font-mono text-[0.82rem] text-ink-muted">
          Nothing here yet. Click &ldquo;Add New&rdquo; to create your first{" "}
          {label.toLowerCase()} entry.
        </div>
      ) : (
        <PortfolioListRows
          records={records}
          page={page}
          pageSize={PAGE_SIZE}
          isSingleton={isSingleton}
          canUpdate={canUpdate}
          canDelete={canDelete}
          onPageChange={setPage}
          onEdit={openEdit}
          onDelete={requestDelete}
        />
      )}

      <PortfolioEditorModal
        open={editorOpen}
        resource={resource}
        label={label}
        isEditing={editingId !== null}
        value={formValue}
        validationError={validationError}
        onChange={setFormValue}
        onClose={closeEditor}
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
