"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom";
  align?: "center" | "start" | "end";
  className?: string;
}

const ALIGN_CLASSES: Record<"center" | "start" | "end", string> = {
  center: "left-1/2 -translate-x-1/2",
  start: "left-0",
  end: "right-0",
};

const ARROW_ALIGN_CLASSES: Record<"center" | "start" | "end", string> = {
  center: "left-1/2 -translate-x-1/2",
  start: "left-2.5",
  end: "right-2.5",
};

export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  className = "inline-flex",
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  const positionClass = side === "top" ? "bottom-full mb-2" : "top-full mt-2";
  const arrowPositionClass =
    side === "top"
      ? "top-full -mt-[4px] border-r border-b"
      : "bottom-full -mb-[4px] border-t border-l";

  return (
    <span
      className={`relative ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      aria-describedby={open ? tooltipId : undefined}
    >
      {children}
      {open ? (
        <span
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-[2px] border border-ink bg-ink px-2.5 py-1 font-mono text-[0.66rem] leading-snug text-paper shadow-[2px_3px_0_rgba(22,21,19,0.22)] transition-opacity duration-150 ${positionClass} ${ALIGN_CLASSES[align]}`}
        >
          {content}
          <span
            aria-hidden="true"
            className={`absolute h-[7px] w-[7px] rotate-45 border-ink bg-ink ${arrowPositionClass} ${ARROW_ALIGN_CLASSES[align]}`}
          />
        </span>
      ) : null}
    </span>
  );
}
