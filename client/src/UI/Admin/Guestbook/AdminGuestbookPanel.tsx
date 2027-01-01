"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GuestbookAdminSchema } from "@/Validators/CommunityValidator";
import type { GuestbookEntry } from "@/Types/Portfolio";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { ImageLightboxModal } from "@/UI/Common/ImageLightboxModal";
import { useToast } from "@/UI/Common/ToastProvider";
import { GuestbookFeedSkeleton } from "@/UI/Skeletons/CommunitySkeletons";
import { uploadGuestbookImages } from "@/UI/Sections/GuestbookApi";
import {
  deleteAdminGuestbookEntry,
  fetchAdminGuestbookEntries,
  updateAdminGuestbookEntry,
} from "@/UI/Admin/Guestbook/AdminGuestbookApi";
import {
  AdminGuestbookCard,
  type AdminGuestbookEditDraft,
} from "@/UI/Admin/Guestbook/AdminGuestbookCard";
import {
  AdminGuestbookToolbar,
  type GuestbookFilterMode,
} from "@/UI/Admin/Guestbook/AdminGuestbookToolbar";

const PAGE_SIZE = 6;

export function AdminGuestbookPanel({
  canUpdate,
  canDelete,
}: {
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const { pushToast } = useToast();
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<GuestbookFilterMode>("all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingEdit, setPendingEdit] =
    useState<AdminGuestbookEditDraft | null>(null);
  const [deletingTarget, setDeletingTarget] = useState<GuestbookEntry | null>(
    null
  );
  const [dialogBusy, setDialogBusy] = useState(false);
  const [lightbox, setLightbox] = useState<{
    images: string[];
    index: number;
  } | null>(null);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      setEntries(await fetchAdminGuestbookEntries());
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Could not load guestbook notes."
      );
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  async function handleQuickToggle(
    entry: GuestbookEntry,
    patch: { pinned?: boolean; approved?: boolean },
    successMsg: string
  ) {
    setBusyId(entry.id);
    try {
      await updateAdminGuestbookEntry(entry.id, {
        id: entry.id,
        name: entry.name,
        handle: entry.handle ?? "",
        website: entry.website ?? "",
        message: entry.message,
        images: entry.images ?? [],
        pinned: patch.pinned ?? Boolean(entry.pinned),
        approved: patch.approved ?? entry.approved !== false,
      });
      pushToast("success", successMsg);
      await loadEntries();
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Could not update note."
      );
    } finally {
      setBusyId(null);
    }
  }

  function requestSaveEdit(draft: AdminGuestbookEditDraft) {
    const parsed = GuestbookAdminSchema.safeParse({
      id: draft.entry.id,
      name: draft.name,
      handle: draft.handle,
      website: draft.website,
      message: draft.message,
      images: draft.existingImages,
      pinned: draft.pinned,
      approved: draft.approved,
    });
    if (!parsed.success) {
      pushToast(
        "error",
        parsed.error.issues[0]?.message || "Please check your edits."
      );
      return;
    }
    setPendingEdit(draft);
  }

  async function confirmSaveEdit() {
    if (!pendingEdit) return;
    setDialogBusy(true);
    try {
      const uploaded =
        pendingEdit.pendingFiles.length > 0
          ? await uploadGuestbookImages(pendingEdit.pendingFiles)
          : [];
      await updateAdminGuestbookEntry(pendingEdit.entry.id, {
        id: pendingEdit.entry.id,
        name: pendingEdit.name.trim(),
        handle: pendingEdit.handle.trim(),
        website: pendingEdit.website.trim(),
        message: pendingEdit.message.trim(),
        images: [...pendingEdit.existingImages, ...uploaded].slice(0, 5),
        pinned: pendingEdit.pinned,
        approved: pendingEdit.approved,
      });
      pendingEdit.onSuccess();
      setPendingEdit(null);
      pushToast("success", "Guestbook note updated.");
      await loadEntries();
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Could not save edits."
      );
    } finally {
      setDialogBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deletingTarget) return;
    setDialogBusy(true);
    try {
      const json = await deleteAdminGuestbookEntry(deletingTarget.id);
      setDeletingTarget(null);
      pushToast("success", json.message || "Guestbook note deleted.");
      await loadEntries();
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Could not delete note."
      );
    } finally {
      setDialogBusy(false);
    }
  }

  const filtered = entries
    .filter((item) => {
      if (filter === "pinned") return Boolean(item.pinned);
      if (filter === "hidden") return item.approved === false;
      return true;
    })
    .sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinDiff !== 0) return pinDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="fade-up space-y-5" style={{ ["--step" as string]: 1 }}>
      <AdminGuestbookToolbar
        count={filtered.length}
        filter={filter}
        onFilterChange={(next) => {
          setFilter(next);
          setPage(1);
        }}
        onRefresh={() => void loadEntries()}
      />

      {loading ? (
        <GuestbookFeedSkeleton />
      ) : pageItems.length === 0 ? (
        <div className="rounded-[2px] border border-rule bg-paper-card/95 p-8 text-center font-mono text-[0.82rem] text-ink-muted">
          No guestbook notes match this view.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[768px]:grid-cols-2">
          {pageItems.map((entry) => (
            <AdminGuestbookCard
              key={entry.id}
              entry={entry}
              canUpdate={canUpdate}
              canDelete={canDelete}
              busyId={busyId}
              onTogglePin={(item) =>
                void handleQuickToggle(
                  item,
                  { pinned: !item.pinned },
                  item.pinned ? "Note unpinned." : "Note pinned to top."
                )
              }
              onToggleApproved={(item) =>
                void handleQuickToggle(
                  item,
                  { approved: item.approved === false },
                  item.approved === false
                    ? "Note approved and visible."
                    : "Note hidden from public wall."
                )
              }
              onRequestSaveEdit={requestSaveEdit}
              onRequestDelete={setDeletingTarget}
              onOpenLightbox={(images, index) => setLightbox({ images, index })}
              onPhotoError={(msg) => pushToast("error", msg)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-rule pt-4 font-mono text-[0.74rem] text-ink-muted">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-3 py-1.5 text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <span>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-3 py-1.5 text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      <ImageLightboxModal
        open={Boolean(lightbox)}
        images={lightbox?.images ?? []}
        initialIndex={lightbox?.index ?? 0}
        onClose={() => setLightbox(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingEdit)}
        title="Save admin edits to this note?"
        description="If you changed the note content, it will display an (edited by admin) badge on the public wall."
        confirmLabel="Yes, save changes"
        busy={dialogBusy}
        onConfirm={() => void confirmSaveEdit()}
        onCancel={() => setPendingEdit(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        title={`Delete ${deletingTarget?.name ?? "visitor"}'s note?`}
        description="This permanently removes the guestbook note from the wall and cannot be undone."
        confirmLabel="Yes, delete note"
        destructive
        busy={dialogBusy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeletingTarget(null)}
      />
    </div>
  );
}
