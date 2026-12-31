"use client";

import { useEffect, useRef, useState } from "react";
import {
  clamp,
  createInitialRopeState,
  DESKTOP_REST_Y,
  MOBILE_REST_Y,
  stepSpringRelease,
  type MascotMode,
  type RopePhysicsState,
} from "@/UI/Mascot/ClaudeRopePhysics";
import { ClaudeMascotSvg } from "@/UI/Mascot/ClaudeMascotSvg";
import {
  applyDragPointerStep,
  applyEdgeAutoScroll,
  applyLimbPlaybackRate,
  computeTargetPlaybackRate,
  createDragOrigin,
  paintRopeAndMascot,
  type DragOrigin,
} from "@/UI/Mascot/ClaudeDomHelpers";

export function ClaudeCode() {
  const [restY, setRestY] = useState(DESKTOP_REST_Y);
  const [mode, setMode] = useState<MascotMode>("idle");

  const anchorRef = useRef<HTMLDivElement | null>(null);
  const ropePathRef = useRef<SVGPathElement | null>(null);
  const mascotBodyRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const rateRafRef = useRef<number | null>(null);
  const modeRef = useRef<MascotMode>("idle");
  const hoveredRef = useRef<boolean>(false);
  const currentRateRef = useRef<number>(1);
  const restYRef = useRef<number>(DESKTOP_REST_Y);

  const dragOriginRef = useRef<DragOrigin | null>(null);

  const physRef = useRef<RopePhysicsState>(
    createInitialRopeState(DESKTOP_REST_Y)
  );

  function ensureRateRamp() {
    if (rateRafRef.current !== null) return;
    let prev = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const target = computeTargetPlaybackRate(
        modeRef.current,
        hoveredRef.current,
        physRef.current.vx,
        physRef.current.vy
      );
      const smooth = 1 - Math.exp(-6.5 * dt);
      currentRateRef.current += (target - currentRateRef.current) * smooth;
      applyLimbPlaybackRate(svgRef.current, currentRateRef.current);

      const closeEnough = Math.abs(currentRateRef.current - target) < 0.025;
      if (closeEnough && modeRef.current === "idle") {
        currentRateRef.current = target;
        applyLimbPlaybackRate(svgRef.current, target);
        rateRafRef.current = null;
        return;
      }

      rateRafRef.current = requestAnimationFrame(tick);
    };

    rateRafRef.current = requestAnimationFrame(tick);
  }

  function paintFrame(state: RopePhysicsState, currentMode: MascotMode) {
    paintRopeAndMascot(
      ropePathRef.current,
      mascotBodyRef.current,
      state,
      currentMode,
      restYRef.current
    );
  }

  function updateDraggedPosition(clientX: number, clientY: number) {
    if (!anchorRef.current || !dragOriginRef.current) return;
    applyDragPointerStep(
      anchorRef.current,
      dragOriginRef.current,
      physRef.current,
      clientX,
      clientY
    );
  }

  function startDragLoop() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    let prevTime = performance.now();

    const step = (now: number) => {
      if (modeRef.current !== "dragging") {
        rafRef.current = null;
        return;
      }
      const dt = Math.min(0.032, (now - prevTime) / 1000);
      prevTime = now;

      const origin = dragOriginRef.current;
      if (origin) {
        applyEdgeAutoScroll(origin.clientY);
        updateDraggedPosition(origin.clientX, origin.clientY);
      }

      const cur = physRef.current;
      cur.dragPhase += 10.5 * dt;
      cur.dragCurve *= Math.exp(-6 * dt);

      paintFrame(cur, "dragging");
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    function syncRestY() {
      const next = window.innerWidth >= 861 ? DESKTOP_REST_Y : MOBILE_REST_Y;
      restYRef.current = next;
      setRestY(next);
      if (modeRef.current === "idle") {
        physRef.current.x = 0;
        physRef.current.y = next;
        paintFrame(physRef.current, "idle");
      }
    }

    syncRestY();
    window.addEventListener("resize", syncRestY);
    return () => {
      window.removeEventListener("resize", syncRestY);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (rateRafRef.current !== null) cancelAnimationFrame(rateRafRef.current);
    };
  }, []);

  function startSpringRelease() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      physRef.current = createInitialRopeState(restYRef.current);
      modeRef.current = "idle";
      setMode("idle");
      paintFrame(physRef.current, "idle");
      ensureRateRamp();
      return;
    }

    const s = physRef.current;
    const displacement = Math.hypot(s.x, s.y - restYRef.current);
    s.wiggleAmp = clamp(displacement * 0.22, 18, 68);
    s.wigglePhase = 0;

    let prevTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - prevTime) / 1000);
      prevTime = now;

      const cur = physRef.current;
      const settled = stepSpringRelease(cur, restYRef.current, dt);
      paintFrame(cur, "releasing");

      if (settled) {
        physRef.current = createInitialRopeState(restYRef.current);
        modeRef.current = "idle";
        setMode("idle");
        paintFrame(physRef.current, "idle");
        ensureRateRamp();
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const anchorEl = anchorRef.current;
    if (!anchorEl) return;

    const cur = physRef.current;
    dragOriginRef.current = createDragOrigin(
      anchorEl,
      cur,
      e.clientX,
      e.clientY
    );

    modeRef.current = "dragging";
    setMode("dragging");
    paintFrame(cur, "dragging");
    startDragLoop();
    ensureRateRamp();
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (modeRef.current !== "dragging" || !dragOriginRef.current) return;
    dragOriginRef.current.clientX = e.clientX;
    dragOriginRef.current.clientY = e.clientY;
    updateDraggedPosition(e.clientX, e.clientY);
    paintFrame(physRef.current, "dragging");
  }

  function handlePointerUp(e: React.PointerEvent<SVGSVGElement>) {
    if (modeRef.current !== "dragging") return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragOriginRef.current = null;
    modeRef.current = "releasing";
    setMode("releasing");
    startSpringRelease();
    ensureRateRamp();
  }

  return (
    <div
      ref={anchorRef}
      data-claude-mode={mode}
      className={`hero-claude-wrap pointer-events-none absolute -top-[140px] right-[2%] origin-top min-[861px]:-top-[150px] min-[861px]:right-auto min-[861px]:left-[42%] ${
        mode === "idle" ? "z-[6]" : "hero-claude-wrap--active z-[60]"
      }`}
      style={{ width: "clamp(92px,9.5vw,140px)", height: `${restY + 90}px` }}
      aria-hidden="true"
    >
      <svg
        className="pointer-events-none absolute top-0 left-1/2 overflow-visible"
        width="1"
        height="1"
        viewBox="0 0 1 1"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          ref={ropePathRef}
          d={`M 0 0 L 0 ${restY}`}
          stroke="var(--ink)"
          strokeWidth="1.25"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      <div
        ref={mascotBodyRef}
        className="pointer-events-none absolute top-0 left-1/2 origin-top will-change-transform"
        style={{
          transform: `translate3d(0px, ${restY}px, 0) translateX(-50%)`,
        }}
      >
        <ClaudeMascotSvg
          svgRef={svgRef}
          mode={mode}
          onPointerEnter={() => {
            hoveredRef.current = true;
            ensureRateRamp();
          }}
          onPointerLeave={() => {
            hoveredRef.current = false;
            ensureRateRamp();
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />
      </div>
    </div>
  );
}
