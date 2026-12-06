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
  /** Half-width of the space the bubble and its label claim: max(radius, label half-width × labelScale). */
  readonly halfWidth: number;
  /** Scale for the label text (1 = full size); shrinks with the bubbles when space is tight. */
  readonly labelScale: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface LayoutOptions {
  /** Viewport width / height. The frame is FRAME_HEIGHT tall and FRAME_HEIGHT × aspect wide. */
  readonly aspect: number;
  readonly cap: number;
  readonly keepOut: readonly Rect[];
  /** Half-width of a skill's label in world units at full size. Omit to ignore labels. */
  readonly labelHalfWidth?: (name: string) => number;
}

/** Hero camera distance from the z = 0 plane. */
export const CAMERA_DISTANCE = 13;
/** Visible world height at z = 0 for the hero camera (fov 38°, distance 13). */
export const FRAME_HEIGHT = 2 * CAMERA_DISTANCE * Math.tan((19 * Math.PI) / 180);
export const MIN_GAP = 0.08;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const GRID_STEP = 0.05;
const SHRINK_STEP = 0.9;
const MAX_SHRINKS = 30;
const DEPTH_STEPS = [-0.9, -0.3, 0.3, 0.9];

export function radiusForLevel(level: number): number {
  return 0.26 + level * 0.07;
}

/** A bubble's claimed box: halfW wide (bubble or label, whichever is wider), r tall. */
interface Body {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly hw: number;
}

interface Frame {
  readonly halfW: number;
  readonly halfH: number;
}

function selectSkills(skills: readonly Skill[], cap: number): Skill[] {
  return skills
    .filter((s) => s.bubble)
    .slice()
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name))
    .slice(0, cap);
}

/** Sunflower seeds on an ellipse that fills the frame: even spread, deterministic. */
function seed(sizes: ReadonlyArray<{ r: number; hw: number }>, frame: Frame): Body[] {
  return sizes.map(({ r, hw }, i) => {
    const t = Math.sqrt((i + 0.5) / sizes.length);
    const angle = i * GOLDEN_ANGLE;
    return { x: Math.cos(angle) * t * Math.max(0, frame.halfW - hw), y: Math.sin(angle) * t * Math.max(0, frame.halfH - r), r, hw };
  });
}

function hitsRect(b: Body, rect: Rect): boolean {
  return b.x + b.hw > rect.x && b.x - b.hw < rect.x + rect.w && b.y + b.r > rect.y && b.y - b.r < rect.y + rect.h;
}

function boxesClash(a: Body, b: Body): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw + MIN_GAP && Math.abs(a.y - b.y) < a.r + b.r + MIN_GAP;
}

/** Every grid point where a box of this size sits fully inside the frame. */
function candidates(r: number, hw: number, frame: Frame): Array<{ x: number; y: number }> {
  const points: Array<{ x: number; y: number }> = [];
  for (let y = -frame.halfH + r; y <= frame.halfH - r + 1e-9; y += GRID_STEP) {
    for (let x = -frame.halfW + hw; x <= frame.halfW - hw + 1e-9; x += GRID_STEP) points.push({ x, y });
  }
  return points;
}

/**
 * Greedy placement, biggest first: each box takes the free grid point nearest its sunflower seed,
 * clear of keepOut and of the boxes already placed. Deterministic and never oscillates.
 */
function settle(sizes: ReadonlyArray<{ r: number; hw: number }>, keepOut: readonly Rect[], frame: Frame): Body[] | null {
  if (sizes.some((s) => s.hw > frame.halfW || s.r > frame.halfH)) return null;
  const seeds = seed(sizes, frame);
  const order = sizes.map((_, i) => i).sort((a, b) => (sizes[b]?.r ?? 0) - (sizes[a]?.r ?? 0) || a - b);
  const placed: Body[] = [];
  const result: Body[] = [];
  for (const i of order) {
    const target = seeds[i] as Body;
    let best: Body | null = null;
    let bestDistance = Infinity;
    for (const p of candidates(target.r, target.hw, frame)) {
      const box: Body = { x: p.x, y: p.y, r: target.r, hw: target.hw };
      const distance = Math.hypot(p.x - target.x, p.y - target.y);
      if (distance >= bestDistance) continue;
      if (keepOut.some((rect) => hitsRect(box, rect)) || placed.some((other) => boxesClash(box, other))) continue;
      best = box;
      bestDistance = distance;
    }
    if (!best) return null;
    placed.push(best);
    result[i] = best;
  }
  return result;
}

/**
 * Places the top `cap` bubble skills around the name: bubbles and their labels never overlap,
 * stay clear of every keepOut rect and inside the frame. If they do not fit at full size,
 * bubbles and labels shrink together until they do.
 */
export function layoutBubbles(skills: readonly Skill[], areas: readonly Area[], opts: LayoutOptions): BubbleSpec[] {
  const chosen = selectSkills(skills, opts.cap);
  const frame: Frame = { halfW: (FRAME_HEIGHT * opts.aspect) / 2, halfH: FRAME_HEIGHT / 2 };
  const colorOf = new Map(areas.map((a) => [a.id, a.color]));
  const labelHalf = chosen.map((s) => opts.labelHalfWidth?.(s.name) ?? 0);

  let scale = 1;
  let bodies: Body[] | null = null;
  for (let attempt = 0; attempt <= MAX_SHRINKS && !bodies; attempt++) {
    const sizes = chosen.map((s, i) => {
      const r = radiusForLevel(s.level) * scale;
      return { r, hw: Math.max(r, (labelHalf[i] ?? 0) * scale) };
    });
    bodies = settle(sizes, opts.keepOut, frame);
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
      halfWidth: body.hw,
      labelScale: scale,
      x: body.x,
      y: body.y,
      z: DEPTH_STEPS[i % DEPTH_STEPS.length] ?? 0,
    };
  });
}

/**
 * Layout happens on the z = 0 plane; a bubble at depth z would project larger and further out.
 * Scales its position and radius so it lands exactly on its laid-out spot and size.
 */
export function placeAtDepth(spec: BubbleSpec): { x: number; y: number; z: number; radius: number } {
  const k = (CAMERA_DISTANCE - spec.z) / CAMERA_DISTANCE;
  return { x: spec.x * k, y: spec.y * k, z: spec.z, radius: spec.radius * k };
}
