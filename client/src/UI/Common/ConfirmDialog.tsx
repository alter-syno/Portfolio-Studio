"use client";

import { AlertTriangle, X } from "lucide-react";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import { AnimatedModal } from "@/UI/Common/AnimatedModal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Yes, proceed",
  cancelLabel = "No, cancel",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatedModal
      open={open}
      ariaLabelledBy="confirm-dialog-title"
      zIndexClass="z-[110]"
      maxWidthClass="max-w-md"
      plantWidthClass="w-24"
    >
      <div className="relative p-6">
        <SparkleIcon className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 text-accent/50" />

        <div className="relative z-[2] flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className={`h-5 w-5 shrink-0 ${destructive ? "text-maroon" : "text-accent"}`}
            />
            <h2
              id="confirm-dialog-title"
              className="m-0 font-serif text-[1.25rem] font-normal text-ink"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close confirmation dialog"
            className="cursor-pointer border-0 bg-transparent p-1 text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="relative z-[2] mt-3 mb-6 font-mono text-[0.83rem] leading-relaxed text-ink-soft">
          {description}
        </p>

        <div className="relative z-[2] flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="cursor-pointer rounded-[2px] border border-rule bg-paper-card px-4 py-2 font-mono text-[0.8rem] text-ink transition-colors hover:bg-paper-deep disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`cursor-pointer rounded-[2px] border px-4 py-2 font-mono text-[0.8rem] text-paper transition-opacity hover:opacity-90 disabled:opacity-50 ${
              destructive ? "border-maroon bg-maroon" : "border-ink bg-ink"
            }`}
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </AnimatedModal>
  );
}
