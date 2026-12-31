"use client";

import { ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import type { FormRecord } from "@/UI/Admin/Forms/FormPrimitives";
import {
  getRecordPrimaryLabel,
  getRecordSecondaryLabel,
} from "@/UI/Admin/Crud/ResourceDefaults";

type RecordRow = FormRecord & { id?: string };

interface PortfolioListRowsProps {
  records: RecordRow[];
  page: number;
  pageSize: number;
  isSingleton: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onPageChange: (nextPage: number) => void;
  onEdit: (item: RecordRow) => void;
  onDelete: (item: RecordRow) => void;
}

export function PortfolioListRows({
  records,
  page,
  pageSize,
  isSingleton,
  canUpdate,
  canDelete,
  onPageChange,
  onEdit,
  onDelete,
}: PortfolioListRowsProps) {
  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRecords = records.slice(startIdx, startIdx + pageSize);

  return (
    <div className="rounded-[2px] border border-rule bg-paper-card/95">
      <div className="divide-y divide-rule">
        {pageRecords.map((item, idx) => {
          const id = String(item.id ?? idx);
          const serial = String(startIdx + idx + 1).padStart(2, "0");
          const primary = getRecordPrimaryLabel(item);
          return (
            <div
              key={id}
              className="fade-up grid grid-cols-[36px_1fr_auto] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-paper-hover"
              style={{ ["--step" as string]: Math.min(idx, 5) }}
            >
              <span className="font-display text-[1.15rem] leading-none text-accent">
                {serial}
              </span>
              <div className="min-w-0">
                <div className="truncate font-serif text-[1rem] text-ink">
                  {primary}
                </div>
                <div className="truncate font-mono text-[0.72rem] text-ink-soft">
                  {getRecordSecondaryLabel(item)}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {canUpdate ? (
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit ${primary}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-ink transition-colors hover:border-ink"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                ) : null}
                {!isSingleton && canDelete ? (
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={`Delete ${primary}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-maroon/40 bg-paper px-2.5 py-1 font-mono text-[0.72rem] text-maroon transition-colors hover:border-maroon"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-deep/50 px-4 py-2.5 font-mono text-[0.72rem] text-ink-soft">
          <span>
            Showing {startIdx + 1}–
            {Math.min(startIdx + pageSize, records.length)} of {records.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2 py-1 text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`min-w-[28px] cursor-pointer rounded-[2px] border px-2 py-1 ${
                    p === safePage
                      ? "border-ink bg-ink text-paper"
                      : "border-rule bg-paper text-ink hover:border-ink"
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-rule bg-paper px-2 py-1 text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
