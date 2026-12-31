"use client";

import { Plus, RefreshCw } from "lucide-react";

interface CrudToolbarProps {
  label: string;
  count: number;
  showCreate: boolean;
  onRefresh: () => void;
  onCreate: () => void;
}

export function CrudToolbar({
  label,
  count,
  showCreate,
  onRefresh,
  onCreate,
}: CrudToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-paper-card/95 px-4 py-3">
      <div>
        <h2 className="m-0 font-serif text-[1.35rem] leading-tight font-normal text-ink">
          {label}
        </h2>
        <p className="mt-0.5 mb-0 font-mono text-[0.72rem] text-ink-muted">
          {count === 1 ? "1 item" : `${count} items`} in {label.toLowerCase()}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-rule bg-paper px-2.5 py-1.5 font-mono text-[0.74rem] text-ink transition-colors hover:border-ink hover:bg-paper-deep"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
        {showCreate ? (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-ink bg-ink px-3 py-1.5 font-mono text-[0.74rem] text-paper transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add New
          </button>
        ) : null}
      </div>
    </div>
  );
}
