"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AdminRow } from "@/UI/Admin/Team/TeamTypes";
import { TeamMemberCard } from "@/UI/Admin/Team/TeamMemberCard";

interface TeamMembersListProps {
  admins: AdminRow[];
  currentAdminId: string;
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  onEdit: (admin: AdminRow) => void;
  onDelete: (admin: AdminRow) => void;
}

export function TeamMembersList({
  admins,
  currentAdminId,
  page,
  pageSize,
  onPageChange,
  onEdit,
  onDelete,
}: TeamMembersListProps) {
  const totalPages = Math.max(1, Math.ceil(admins.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageAdmins = admins.slice(startIdx, startIdx + pageSize);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 min-[768px]:grid-cols-2">
        {pageAdmins.map((admin) => (
          <TeamMemberCard
            key={admin.id}
            admin={admin}
            isSelf={admin.id === currentAdminId}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between rounded-[2px] border border-rule bg-paper-card/95 px-4 py-2 font-mono text-[0.72rem] text-ink-soft">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2 py-1 text-ink disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2 py-1 text-ink disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
