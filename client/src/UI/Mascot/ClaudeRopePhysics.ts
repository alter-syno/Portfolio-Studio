export type MascotMode = "idle" | "dragging" | "releasing";

export interface RopePhysicsState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wiggleAmp: number;
  wigglePhase: number;
  dragCurve: number;
  dragPhase: number;
}

export const DESKTOP_REST_Y = 150;
export const MOBILE_REST_Y = 140;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function createInitialRopeState(restY: number): RopePhysicsState {
  return {
    x: 0,
    y: restY,
    vx: 0,
    vy: 0,
    wiggleAmp: 0,
    wigglePhase: 0,
    dragCurve: 0,
    dragPhase: 0,
  };
}

export function buildRopePath(
  state: RopePhysicsState,
  mode: MascotMode,
  restY: number
): string {
  const { x, y, wiggleAmp, wigglePhase, dragCurve, dragPhase } = state;
  const dist = Math.hypot(x, y) || 1;
  const nx = -y / dist;
  const ny = x / dist;

  if (mode === "releasing" && wiggleAmp > 0.25) {
    const wave1 = Math.sin(wigglePhase) * wiggleAmp;
    const wave2 = Math.sin(wigglePhase * 1.45 + 1.8) * wiggleAmp * 0.72;
    const c1x = x * 0.33 + nx * wave1;
    const c1y = y * 0.33 + ny * wave1;
    const c2x = x * 0.67 - nx * wave2;
    const c2y = y * 0.67 - ny * wave2;
    return `M 0 0 C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  if (mode === "dragging") {
    const slack = Math.max(0, restY - dist);
    const sagY = slack * 0.38;
    const tensionBuzz = Math.sin(dragPhase * 1.8) * clamp(dist / 90, 2, 10);
    const midX = x * 0.5 + nx * (dragCurve + tensionBuzz);
    const midY = y * 0.5 + ny * (dragCurve + tensionBuzz) + sagY;
    return `M 0 0 Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  return `M 0 0 L ${x.toFixed(1)} ${y.toFixed(1)}`;
}

export function buildMascotTransform(
  state: RopePhysicsState,
  mode: MascotMode,
  restY: number
): string {
  const { x, y, vx, vy, dragPhase } = state;
  const dist = Math.hypot(x, y) || 1;
  const ropeAngle = Math.atan2(-x, Math.max(24, y)) * (180 / Math.PI);
  const dragSquirm = mode === "dragging" ? Math.sin(dragPhase * 1.9) * 8.5 : 0;
  const velTilt = mode === "releasing" ? clamp(-vx * 0.018, -24, 24) : 0;
  const rot = clamp(ropeAngle + velTilt + dragSquirm, -64, 64);

  let scaleY = 1;
  if (mode === "dragging") {
    const stretch = Math.max(0, dist - restY);
    const pulse = Math.sin(dragPhase * 2.4) * 0.045;
    scaleY = 1 + clamp(stretch / 1800, 0, 0.14) + pulse;
  } else if (mode === "releasing") {
    scaleY = 1 + clamp(vy * 0.00026, -0.16, 0.18);
  }
  const scaleX = 1 / Math.sqrt(Math.max(0.75, scaleY));

  return `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateX(-50%) rotate(${rot.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
}

export function stepSpringRelease(
  state: RopePhysicsState,
  targetY: number,
  dt: number
): boolean {
  const kx = 145;
  const cx = 6.2;
  const ky = 190;
  const cy = 7.0;

  const ax = -kx * state.x - cx * state.vx;
  const ay = -ky * (state.y - targetY) - cy * state.vy;

  state.vx += ax * dt;
  state.vy += ay * dt;
  state.x += state.vx * dt;
  state.y = Math.max(18, state.y + state.vy * dt);

  state.wigglePhase += 28 * dt;
  state.wiggleAmp *= Math.exp(-2.8 * dt);

  return (
    Math.hypot(state.x, state.y - targetY) < 0.45 &&
    Math.hypot(state.vx, state.vy) < 4.5 &&
    state.wiggleAmp < 0.35
  );
}
