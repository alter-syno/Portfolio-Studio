"use client";

import { Trash2, UserCog } from "lucide-react";
import { type AdminRow, ROLE_LABELS } from "@/UI/Admin/Team/TeamTypes";

interface TeamMemberCardProps {
  admin: AdminRow;
  isSelf: boolean;
  onEdit: (admin: AdminRow) => void;
  onDelete: (admin: AdminRow) => void;
}

export function TeamMemberCard({
  admin,
  isSelf,
  onEdit,
  onDelete,
}: TeamMemberCardProps) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-[2px] border border-rule bg-paper-card/95 p-4">
      <div className="flex items-center gap-3">
        {admin.profilePhoto ? (
          <img
            src={admin.profilePhoto}
            alt={admin.name}
            className="h-11 w-11 rounded-full border border-rule object-cover"
          />
        ) : (
          <div className="grid h-11 w-11 place-items-center rounded-full border border-rule bg-paper-deep font-serif text-base text-ink">
            {admin.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <div className="truncate font-serif text-[1.02rem] text-ink">
            {admin.name}
          </div>
          <div className="truncate font-mono text-[0.72rem] text-ink-soft">
            @{admin.username} · {admin.email}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span className="rounded-[2px] border border-forest/40 bg-forest/10 px-2 py-0.5 font-mono text-[0.65rem] uppercase text-forest">
              {ROLE_LABELS[admin.role.name] ?? admin.role.name}
            </span>
            <span
              className={`rounded-[2px] border px-2 py-0.5 font-mono text-[0.65rem] uppercase ${
                admin.isActive
                  ? "border-rule text-ink-muted"
                  : "border-maroon text-maroon"
              }`}
            >
              {admin.isActive ? "Active" : "Paused"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onEdit(admin)}
          aria-label={`Edit ${admin.name}`}
          className="cursor-pointer rounded-[2px] border border-rule bg-paper p-1.5 text-ink hover:border-ink"
        >
          <UserCog className="h-3.5 w-3.5" />
        </button>
        {!isSelf && !admin.isSeededPrimary ? (
          <button
            type="button"
            onClick={() => onDelete(admin)}
            aria-label={`Remove ${admin.name}`}
            className="cursor-pointer rounded-[2px] border border-maroon/40 bg-paper p-1.5 text-maroon hover:border-maroon"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
