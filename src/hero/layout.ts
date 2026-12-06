import type { Area, Skill } from '../content/schema';

/** World-space rectangle, origin at the frame centre, y up. (x, y) is the bottom-left corner. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface BubbleSpec {
  readonly name: string;
  readonly color: string;
  readonly proof: string;
  readonly level: number;
  readonly radius: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface LayoutOptions {
  /** Viewport width / height. The frame is FRAME_HEIGHT tall and FRAME_HEIGHT × aspect wide. */
  readonly aspect: number;
  readonly cap: number;
  readonly keepOut: readonly Rect[];
}

/** Visible world height at z = 0 for the hero camera (fov 38°, distance 13). */
export const FRAME_HEIGHT = 2 * 13 * Math.tan((19 * Math.PI) / 180);
export const MIN_GAP = 0.08;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const RELAX_ITERATIONS = 200;
const SHRINK_STEP = 0.9;
const MAX_SHRINKS = 30;
const DEPTH_STEPS = [-0.9, -0.3, 0.3, 0.9];

export function radiusForLevel(level: number): number {
  return 0.26 + level * 0.07;
}

interface Body {
  x: number;
  y: number;
  readonly r: number;
}

function selectSkills(skills: readonly Skill[], cap: number): Skill[] {
  return skills
    .filter((s) => s.bubble)
    .slice()
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name))
    .slice(0, cap);
}

/** Sunflower seeds on an ellipse that fills the frame: even spread, deterministic. */
function seed(count: number, radii: readonly number[], halfW: number, halfH: number): Body[] {
  return radii.map((r, i) => {
    const t = Math.sqrt((i + 0.5) / count);
    const angle = i * GOLDEN_ANGLE;
    return { x: Math.cos(angle) * t * (halfW - r), y: Math.sin(angle) * t * (halfH - r), r };
  });
}

function separatePair(a: Body, b: Body): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const need = a.r + b.r + MIN_GAP;
  if (dist >= need) return false;
  // Coincident centres: push along a fixed, deterministic direction.
  const [ux, uy] = dist > 1e-9 ? [dx / dist, dy / dist] : [1, 0];
  const push = (need - dist) / 2 + 1e-6;
  a.x -= ux * push;
  a.y -= uy * push;
  b.x += ux * push;
  b.y += uy * push;
  return true;
}

function escapeRect(b: Body, rect: Rect, halfW: number, halfH: number): boolean {
  const cx = Math.max(rect.x, Math.min(b.x, rect.x + rect.w));
  const cy = Math.max(rect.y, Math.min(b.y, rect.y + rect.h));
  const dist = Math.hypot(b.x - cx, b.y - cy);
  if (dist >= b.r) return false;
  if (dist > 1e-9) {
    const push = b.r - dist + 1e-6;
    b.x += ((b.x - cx) / dist) * push;
    b.y += ((b.y - cy) / dist) * push;
    return true;
  }
  // Centre inside the rect: leave through the nearest edge that stays inside the frame.
  const inFrame = (p: { x: number; y: number }): boolean => Math.abs(p.x) + b.r <= halfW && Math.abs(p.y) + b.r <= halfH;
  const exits = [
    { d: b.x - rect.x, x: rect.x - b.r - 1e-6, y: b.y },
    { d: rect.x + rect.w - b.x, x: rect.x + rect.w + b.r + 1e-6, y: b.y },
    { d: b.y - rect.y, x: b.x, y: rect.y - b.r - 1e-6 },
    { d: rect.y + rect.h - b.y, x: b.x, y: rect.y + rect.h + b.r + 1e-6 },
  ]
    .filter(inFrame)
    .sort((p, q) => p.d - q.d);
  const best = exits[0];
  if (best) {
    b.x = best.x;
    b.y = best.y;
  }
  return true;
}

function clampToFrame(b: Body, halfW: number, halfH: number): boolean {
  const x = Math.max(-halfW + b.r, Math.min(halfW - b.r, b.x));
  const y = Math.max(-halfH + b.r, Math.min(halfH - b.r, b.y));
  const moved = x !== b.x || y !== b.y;
  b.x = x;
  b.y = y;
  return moved;
}

/** One relaxation pass over all constraints. */
function relaxOnce(bodies: Body[], keepOut: readonly Rect[], halfW: number, halfH: number): void {
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) separatePair(bodies[i] as Body, bodies[j] as Body);
  }
  for (const b of bodies) {
    for (const rect of keepOut) escapeRect(b, rect, halfW, halfH);
    clampToFrame(b, halfW, halfH);
  }
}

function rectDistance(b: Body, rect: Rect): number {
  const cx = Math.max(rect.x, Math.min(b.x, rect.x + rect.w));
  const cy = Math.max(rect.y, Math.min(b.y, rect.y + rect.h));
  return Math.hypot(b.x - cx, b.y - cy);
}

/** True when every constraint holds: no overlaps, clear of keepOut, inside the frame. */
function isValid(bodies: readonly Body[], keepOut: readonly Rect[], halfW: number, halfH: number): boolean {
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i] as Body;
    if (Math.abs(a.x) + a.r > halfW + 1e-9 || Math.abs(a.y) + a.r > halfH + 1e-9) return false;
    if (keepOut.some((rect) => rectDistance(a, rect) < a.r)) return false;
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j] as Body;
      if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + MIN_GAP) return false;
    }
  }
  return true;
}

/** Runs relaxation; returns the settled bodies, or null if they never stopped colliding. */
function settle(radii: readonly number[], keepOut: readonly Rect[], halfW: number, halfH: number): Body[] | null {
  const bodies = seed(radii.length, radii, halfW, halfH);
  for (let i = 0; i < RELAX_ITERATIONS; i++) {
    if (isValid(bodies, keepOut, halfW, halfH)) return bodies;
    relaxOnce(bodies, keepOut, halfW, halfH);
  }
  return isValid(bodies, keepOut, halfW, halfH) ? bodies : null;
}

/**
 * Places the top `cap` bubble skills around the name: no overlaps, clear of every keepOut rect,
 * inside the frame. If they do not fit at full size, all radii shrink together until they do.
 */
export function layoutBubbles(skills: readonly Skill[], areas: readonly Area[], opts: LayoutOptions): BubbleSpec[] {
  const chosen = selectSkills(skills, opts.cap);
  const halfW = (FRAME_HEIGHT * opts.aspect) / 2;
  const halfH = FRAME_HEIGHT / 2;
  const colorOf = new Map(areas.map((a) => [a.id, a.color]));

  let scale = 1;
  let bodies: Body[] | null = null;
  for (let attempt = 0; attempt <= MAX_SHRINKS && !bodies; attempt++) {
    bodies = settle(chosen.map((s) => radiusForLevel(s.level) * scale), opts.keepOut, halfW, halfH);
    if (!bodies) scale *= SHRINK_STEP;
  }
  if (!bodies) return [];

  return chosen.map((skill, i) => {
    const body = bodies[i] as Body;
    return {
      name: skill.name,
      color: colorOf.get(skill.area) ?? '#ffffff',
      proof: skill.proof ?? '',
      level: skill.level,
      radius: body.r,
      x: body.x,
      y: body.y,
      z: DEPTH_STEPS[i % DEPTH_STEPS.length] ?? 0,
    };
  });
}
