"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface FloatingOverlayProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  triggerLabel: string;
  closeLabel?: string;
  triggerIcon: ReactNode;
  closeIcon?: ReactNode;
  badgeText?: string | number;
  closeOnEscape?: boolean;
  panelClassName?: string;
  children: ReactNode;
}

export function FloatingOverlay({
  open,
  onToggle,
  onClose,
  triggerLabel,
  closeLabel = "Close panel",
  triggerIcon,
  closeIcon,
  badgeText,
  closeOnEscape = true,
  panelClassName = "",
  children,
}: FloatingOverlayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !closeOnEscape) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, closeOnEscape, onClose]);

  if (!mounted) return null;

  return createPortal(
    <>
      {open ? (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-[60] bg-ink/45 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none"
        />
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-label={triggerLabel}
          className={`modal-panel-enter fixed right-4 bottom-20 z-[61] max-h-[min(78dvh,calc(100dvh-7.5rem))] w-[min(410px,calc(100vw-2rem))] overflow-y-auto rounded-[2px] border border-ink bg-paper shadow-[6px_8px_0_var(--ink)] sm:right-6 sm:bottom-24 ${panelClassName}`}
        >
          {children}
        </div>
      ) : null}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? closeLabel : triggerLabel}
        title={open ? closeLabel : triggerLabel}
        className="fixed right-4 bottom-4 z-[61] grid h-14 w-14 cursor-pointer place-items-center rounded-full border border-ink bg-ink text-paper shadow-[4px_6px_0_rgba(22,21,19,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent active:translate-y-0 sm:right-6 sm:bottom-6"
      >
        {open ? (closeIcon ?? <X className="h-5 w-5" />) : triggerIcon}
        {!open && badgeText !== undefined && badgeText !== "" ? (
          <span className="absolute -top-1 -right-1 grid min-h-5 min-w-5 place-items-center rounded-full border border-paper bg-accent px-1 font-mono text-[0.62rem] leading-none font-semibold text-paper">
            {badgeText}
          </span>
        ) : null}
      </button>
    </>,
    document.body
  );
}
