"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ModalPortal } from "@/UI/Common/ModalPortal";
import { CornerSprig } from "@/UI/Decorations/BotanicalPlants";

interface AnimatedModalProps {
  open: boolean;
  onClose?: () => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  zIndexClass?: string;
  maxWidthClass?: string;
  plantWidthClass?: string;
  children: ReactNode;
}

export function AnimatedModal({
  open,
  ariaLabel,
  ariaLabelledBy,
  zIndexClass = "z-[95]",
  maxWidthClass = "max-w-2xl",
  plantWidthClass = "w-28",
  children,
}: AnimatedModalProps) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
    } else if (rendered) {
      setClosing(true);
      const timer = window.setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, 200);
      return () => window.clearTimeout(timer);
    }
  }, [open, rendered]);

  if (!rendered) return null;

  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={`fixed inset-0 ${zIndexClass} flex items-center justify-center bg-[#161513]/60 p-4 backdrop-blur-[2px] ${
          closing ? "modal-backdrop-exit" : "modal-backdrop-enter"
        }`}
      >
        <div
          className={`relative flex max-h-[88vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-[2px] border border-ink bg-paper shadow-[8px_10px_0_var(--ink)] ${
            closing ? "modal-panel-exit" : "modal-panel-enter"
          }`}
        >
          <CornerSprig
            className={`pointer-events-none top-0 right-0 ${plantWidthClass} opacity-[0.13] [animation:none]`}
          />
          {children}
        </div>
      </div>
    </ModalPortal>
  );
}
