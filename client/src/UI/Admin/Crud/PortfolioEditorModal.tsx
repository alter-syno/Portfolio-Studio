"use client";

import { X } from "lucide-react";
import type { PortfolioResourceKey } from "@/Infrastructure/Routes/RouteRegistry";
import { AnimatedModal } from "@/UI/Common/AnimatedModal";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import type { FormRecord } from "@/UI/Admin/Forms/FormPrimitives";
import { PortfolioFormRouter } from "@/UI/Admin/Forms/PortfolioFormRouter";

interface PortfolioEditorModalProps {
  open: boolean;
  resource: PortfolioResourceKey;
  label: string;
  isEditing: boolean;
  value: FormRecord;
  validationError: string | null;
  onChange: (next: FormRecord) => void;
  onClose: () => void;
  onSave: () => void;
}

export function PortfolioEditorModal({
  open,
  resource,
  label,
  isEditing,
  value,
  validationError,
  onChange,
  onClose,
  onSave,
}: PortfolioEditorModalProps) {
  return (
    <AnimatedModal
      open={open}
      ariaLabel={isEditing ? `Edit ${label}` : `Add ${label}`}
      zIndexClass="z-[95]"
      maxWidthClass="max-w-2xl"
    >
      <div className="relative z-[2] flex items-center justify-between border-b border-rule px-6 py-4">
        <div className="flex items-center gap-2">
          <SparkleIcon className="h-4 w-4 text-accent" />
          <h3 className="m-0 font-serif text-[1.3rem] font-normal text-ink">
            {isEditing ? `Edit ${label}` : `Add New ${label}`}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close editor"
          className="cursor-pointer border-0 bg-transparent p-1 text-ink-muted hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="relative z-[2] flex-1 overflow-y-auto px-6 py-5">
        {validationError ? (
          <div
            role="alert"
            className="mb-4 rounded-[2px] border border-maroon bg-maroon/10 px-3 py-2 font-mono text-[0.76rem] text-maroon"
          >
            {validationError}
          </div>
        ) : null}

        <PortfolioFormRouter
          resource={resource}
          value={value}
          onChange={onChange}
        />
      </div>

      <div className="relative z-[2] flex justify-end gap-3 border-t border-rule bg-paper-card px-6 py-3.5">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-[2px] border border-rule bg-paper px-4 py-2 font-mono text-[0.78rem] text-ink hover:bg-paper-deep"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          className="cursor-pointer rounded-[2px] border border-ink bg-ink px-4 py-2 font-mono text-[0.78rem] text-paper hover:opacity-90"
        >
          Save Changes
        </button>
      </div>
    </AnimatedModal>
  );
}
