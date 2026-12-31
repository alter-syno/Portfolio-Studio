"use client";

import type { PointerEvent, RefObject } from "react";
import type { MascotMode } from "@/UI/Mascot/ClaudeRopePhysics";

interface ClaudeMascotSvgProps {
  svgRef: RefObject<SVGSVGElement | null>;
  mode: MascotMode;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onPointerDown: (e: PointerEvent<SVGSVGElement>) => void;
  onPointerMove: (e: PointerEvent<SVGSVGElement>) => void;
  onPointerUp: (e: PointerEvent<SVGSVGElement>) => void;
}

export function ClaudeMascotSvg({
  svgRef,
  mode,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: ClaudeMascotSvgProps) {
  return (
    <svg
      ref={svgRef}
      data-claude-state={mode}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`claude-mascot pointer-events-auto -mt-px block h-auto w-[clamp(92px,9.5vw,140px)] touch-none select-none overflow-visible ${
        mode === "dragging" ? "cursor-grabbing" : "cursor-grab"
      }`}
      viewBox="-2 0 20 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        className="claude-arm claude-arm--left"
        x="0"
        y="4"
        width="2.6"
        height="2"
        fill="#d97757"
      />
      <rect
        className="claude-arm claude-arm--right"
        x="13.4"
        y="4"
        width="2.6"
        height="2"
        fill="#d97757"
      />
      <rect
        className="claude-leg claude-leg--1"
        x="3"
        y="7.4"
        width="1"
        height="2.6"
        fill="#d97757"
      />
      <rect
        className="claude-leg claude-leg--2"
        x="5"
        y="7.4"
        width="1"
        height="2.6"
        fill="#d97757"
      />
      <rect
        className="claude-leg claude-leg--3"
        x="10"
        y="7.4"
        width="1"
        height="2.6"
        fill="#d97757"
      />
      <rect
        className="claude-leg claude-leg--4"
        x="12"
        y="7.4"
        width="1"
        height="2.6"
        fill="#d97757"
      />
      <rect x="2" y="0" width="12" height="8" fill="#d97757" />
      <rect
        className="claude-eye"
        x="4"
        y="2"
        width="1"
        height="2"
        fill="#161513"
      />
      <rect
        className="claude-eye"
        x="11"
        y="2"
        width="1"
        height="2"
        fill="#161513"
      />
    </svg>
  );
}
