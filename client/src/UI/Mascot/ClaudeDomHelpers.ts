import {
  buildMascotTransform,
  buildRopePath,
  clamp,
  type MascotMode,
  type RopePhysicsState,
} from "@/UI/Mascot/ClaudeRopePhysics";

export function paintRopeAndMascot(
  pathEl: SVGPathElement | null,
  bodyEl: HTMLDivElement | null,
  state: RopePhysicsState,
  mode: MascotMode,
  restY: number
): void {
  if (!pathEl || !bodyEl) return;
  pathEl.setAttribute("d", buildRopePath(state, mode, restY));
  bodyEl.style.transform = buildMascotTransform(state, mode, restY);
}

export interface DragOrigin {
  offsetX: number;
  offsetY: number;
  clientX: number;
  clientY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
}

export function applyLimbPlaybackRate(
  svg: SVGSVGElement | null,
  rate: number
): void {
  if (!svg || typeof svg.querySelectorAll !== "function") return;
  const limbs = svg.querySelectorAll(".claude-arm, .claude-leg");
  limbs.forEach((el) => {
    if (typeof el.getAnimations !== "function") return;
    for (const anim of el.getAnimations()) {
      if (Math.abs(anim.playbackRate - rate) > 0.01) {
        anim.playbackRate = rate;
      }
    }
  });
}

export function computeTargetPlaybackRate(
  mode: MascotMode,
  hovered: boolean,
  vx: number,
  vy: number
): number {
  if (mode === "dragging") return 5.8;
  if (mode === "releasing") {
    const speed = Math.hypot(vx, vy);
    const base = hovered ? 2.6 : 1.0;
    return clamp(base + speed / 140, base, 5.2);
  }
  return hovered ? 3.2 : 1.0;
}

export function applyEdgeAutoScroll(clientY: number): void {
  const edgeZone = 68;
  if (clientY > window.innerHeight - edgeZone) {
    const factor = (clientY - (window.innerHeight - edgeZone)) / edgeZone;
    window.scrollBy(0, Math.ceil(factor * 14));
  } else if (clientY < edgeZone && window.scrollY > 0) {
    const factor = (edgeZone - clientY) / edgeZone;
    window.scrollBy(0, -Math.ceil(factor * 14));
  }
}

export function createDragOrigin(
  anchorEl: HTMLDivElement,
  phys: RopePhysicsState,
  clientX: number,
  clientY: number
): DragOrigin {
  const rect = anchorEl.getBoundingClientRect();
  const anchorX = rect.left + rect.width / 2;
  const anchorY = rect.top;
  return {
    offsetX: clientX - (anchorX + phys.x),
    offsetY: clientY - (anchorY + phys.y),
    clientX,
    clientY,
    lastX: phys.x,
    lastY: phys.y,
    lastTime: performance.now(),
  };
}

export function applyDragPointerStep(
  anchorEl: HTMLDivElement,
  origin: DragOrigin,
  phys: RopePhysicsState,
  clientX: number,
  clientY: number
): void {
  const rect = anchorEl.getBoundingClientRect();
  const anchorX = rect.left + rect.width / 2;
  const anchorY = rect.top;

  const now = performance.now();
  const dt = Math.max(0.008, (now - origin.lastTime) / 1000);

  const minX = -anchorX + 20;
  const maxX = window.innerWidth - anchorX - 20;
  const minY = -anchorY + 20;
  const docMaxY =
    document.documentElement.scrollHeight - window.scrollY - anchorY - 24;
  const viewMaxY = window.innerHeight - anchorY - 24;
  const maxY = Math.max(viewMaxY, docMaxY);

  const nextX = clamp(clientX - anchorX - origin.offsetX, minX, maxX);
  const nextY = clamp(clientY - anchorY - origin.offsetY, minY, maxY);

  const vx = clamp((nextX - origin.lastX) / dt, -1600, 1600);
  const vy = clamp((nextY - origin.lastY) / dt, -1600, 1600);

  origin.lastX = nextX;
  origin.lastY = nextY;
  origin.lastTime = now;

  phys.x = nextX;
  phys.y = nextY;
  phys.vx = vx * 0.35;
  phys.vy = vy * 0.35;
  phys.dragCurve = clamp(-vx * 0.025, -32, 32);
}
