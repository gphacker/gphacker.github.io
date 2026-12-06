import { describe, expect, it } from 'vitest';
import { CAMERA_DISTANCE, FRAME_HEIGHT, MIN_GAP, layoutBubbles, placeAtDepth, radiusForLevel, type BubbleSpec, type Rect } from '../../src/hero/layout';
import type { Area, Skill } from '../../src/content/schema';

const areas: Area[] = [
  { id: 'backend', label: 'Backend', color: '#5fd4ff' },
  { id: 'data', label: 'Data', color: '#4fe3a8' },
];

function skills(count: number): Skill[] {
  return Array.from({ length: count }, (_, i) => ({
    name: i === 0 ? 'Spring Cloud Gateway' : `Skill ${String(i).padStart(2, '0')}`,
    area: i % 2 ? 'data' : 'backend',
    level: (i % 5) + 1,
    bubble: true,
    proof: 'p',
  }));
}

/** Name box in the upper middle and hero text along the bottom, as the hero passes them. */
function keepOutFor(aspect: number): Rect[] {
  const width = FRAME_HEIGHT * aspect;
  const nameW = Math.min(6.6, width * 0.9);
  return [
    { x: -nameW / 2, y: 0.9, w: nameW, h: 1.6 },
    { x: -width / 2, y: -FRAME_HEIGHT / 2, w: width, h: aspect < 1 ? 3.4 : 2.2 },
  ];
}

function overlaps(a: BubbleSpec, b: BubbleSpec): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius + MIN_GAP - 1e-9;
}

function hitsRect(b: BubbleSpec, r: Rect): boolean {
  const cx = Math.max(r.x, Math.min(b.x, r.x + r.w));
  const cy = Math.max(r.y, Math.min(b.y, r.y + r.h));
  return Math.hypot(b.x - cx, b.y - cy) < b.radius - 1e-9;
}

const ASPECTS = [16 / 9, 375 / 812];

describe('layoutBubbles', () => {
  it('caps to 18 keeping the highest levels', () => {
    const result = layoutBubbles(skills(21), areas, { aspect: 16 / 9, cap: 18, keepOut: keepOutFor(16 / 9) });
    expect(result).toHaveLength(18);
    const dropped = skills(21).filter((s) => !result.some((b) => b.name === s.name));
    const minKept = Math.min(...result.map((b) => b.level));
    expect(dropped.every((s) => s.level <= minKept)).toBe(true);
  });

  it('cap 10 keeps the top 10', () => {
    const result = layoutBubbles(skills(18), areas, { aspect: 16 / 9, cap: 10, keepOut: [] });
    expect(result).toHaveLength(10);
    expect(Math.min(...result.map((b) => b.level))).toBeGreaterThanOrEqual(3);
  });

  it('ignores skills not marked as bubbles', () => {
    const list = skills(5).map((s, i) => ({ ...s, bubble: i < 2 }));
    expect(layoutBubbles(list, areas, { aspect: 16 / 9, cap: 18, keepOut: [] })).toHaveLength(2);
  });

  for (const aspect of ASPECTS) {
    it(`no two bubbles overlap at aspect ${aspect.toFixed(2)}`, () => {
      const result = layoutBubbles(skills(18), areas, { aspect, cap: 18, keepOut: keepOutFor(aspect) });
      expect(result).toHaveLength(18);
      for (let i = 0; i < result.length; i++) {
        for (let j = i + 1; j < result.length; j++) {
          expect(overlaps(result[i] as BubbleSpec, result[j] as BubbleSpec), `${i} vs ${j}`).toBe(false);
        }
      }
    });

    it(`no bubble intersects keepOut or leaves the frame at aspect ${aspect.toFixed(2)}`, () => {
      const keepOut = keepOutFor(aspect);
      const halfW = (FRAME_HEIGHT * aspect) / 2;
      for (const b of layoutBubbles(skills(18), areas, { aspect, cap: 18, keepOut })) {
        for (const r of keepOut) expect(hitsRect(b, r), b.name).toBe(false);
        expect(Math.abs(b.x) + b.radius).toBeLessThanOrEqual(halfW + 1e-9);
        expect(Math.abs(b.y) + b.radius).toBeLessThanOrEqual(FRAME_HEIGHT / 2 + 1e-9);
      }
    });
  }

  it('is deterministic', () => {
    const opts = { aspect: 16 / 9, cap: 18, keepOut: keepOutFor(16 / 9) };
    expect(layoutBubbles(skills(18), areas, opts)).toEqual(layoutBubbles(skills(18), areas, opts));
  });

  it('carries colour and proof through', () => {
    const [first] = layoutBubbles(skills(1), areas, { aspect: 16 / 9, cap: 18, keepOut: [] });
    expect(first?.color).toBe('#5fd4ff');
    expect(first?.proof).toBe('p');
  });
});

describe('layoutBubbles with labels', () => {
  /** ~11.5 px monospace label at an 812 px tall canvas: about 0.04 world units per character, each side. */
  const labelHalfWidth = (name: string): number => name.length * 0.04 + 0.05;
  const labelled = skills(18).map((s, i) => (i === 0 ? { ...s, level: 5 } : s));

  function boxesOverlap(a: BubbleSpec, b: BubbleSpec): boolean {
    return Math.abs(a.x - b.x) < a.halfWidth + b.halfWidth + MIN_GAP - 1e-9 && Math.abs(a.y - b.y) < a.radius + b.radius + MIN_GAP - 1e-9;
  }

  function boxHitsRect(b: BubbleSpec, r: Rect): boolean {
    return b.x + b.halfWidth > r.x + 1e-9 && b.x - b.halfWidth < r.x + r.w - 1e-9 && b.y + b.radius > r.y + 1e-9 && b.y - b.radius < r.y + r.h - 1e-9;
  }

  for (const aspect of ASPECTS) {
    it(`label boxes never overlap each other, keepOut or the frame edge at aspect ${aspect.toFixed(2)}`, () => {
      const keepOut = keepOutFor(aspect);
      const result = layoutBubbles(labelled, areas, { aspect, cap: 18, keepOut, labelHalfWidth });
      expect(result).toHaveLength(18);
      const halfW = (FRAME_HEIGHT * aspect) / 2;
      for (let i = 0; i < result.length; i++) {
        const a = result[i] as BubbleSpec;
        expect(a.halfWidth).toBeGreaterThanOrEqual(Math.max(a.radius, labelHalfWidth(a.name) * a.labelScale) - 1e-9);
        expect(Math.abs(a.x) + a.halfWidth).toBeLessThanOrEqual(halfW + 1e-9);
        for (const r of keepOut) expect(boxHitsRect(a, r), a.name).toBe(false);
        for (let j = i + 1; j < result.length; j++) expect(boxesOverlap(a, result[j] as BubbleSpec), `${a.name} vs ${result[j]?.name}`).toBe(false);
      }
    });
  }

  it('keeps labels at full size when there is room', () => {
    const result = layoutBubbles(skills(6), areas, { aspect: 16 / 9, cap: 18, keepOut: [], labelHalfWidth });
    expect(result.every((b) => b.labelScale === 1)).toBe(true);
  });
});

describe('radiusForLevel', () => {
  it('grows with level', () => {
    expect(radiusForLevel(1)).toBeCloseTo(0.33);
    expect(radiusForLevel(5)).toBeCloseTo(0.61);
    expect(radiusForLevel(4)).toBeGreaterThan(radiusForLevel(3));
  });
});

describe('layoutBubbles with overlapping keep-out rects', () => {
  // Measured from the real hero at 945×880: the nav pill overlaps the legend row and pokes past the frame top.
  const realKeepOut: Rect[] = [
    { x: -4.0955, y: 0.1951, w: 8.191, h: 2.1099 },
    { x: -4.4802, y: -4.0996, w: 8.9604, h: 2.6459 },
    { x: -4.4802, y: 3.1479, w: 6.2174, h: 0.6424 },
    { x: -2.5059, y: 3.6667, w: 5.0119, h: 0.8968 },
  ];

  it('uses the free space instead of shrinking to unreadable sizes', () => {
    const specs = layoutBubbles(skills(13), areas, { aspect: 945 / 880, cap: 18, keepOut: realKeepOut, labelHalfWidth: () => 0.4 });
    expect(specs[0]?.labelScale).toBeGreaterThanOrEqual(0.7);
  });

  it('still places every bubble clear of all of them', () => {
    const specs = layoutBubbles(skills(13), areas, { aspect: 945 / 880, cap: 18, keepOut: realKeepOut, labelHalfWidth: () => 0.4 });
    expect(specs).toHaveLength(13);
    for (const s of specs) {
      for (const r of realKeepOut) {
        expect(s.x + s.halfWidth > r.x && s.x - s.halfWidth < r.x + r.w && s.y + s.radius > r.y && s.y - s.radius < r.y + r.h).toBe(false);
      }
    }
  });
});

describe('placeAtDepth', () => {
  it('puts a bubble at depth z where it projects onto its laid-out spot and size', () => {
    const spec = { x: 3, y: -2, z: 0.9, radius: 0.5 } as BubbleSpec;
    const placed = placeAtDepth(spec);
    const toScreenPlane = CAMERA_DISTANCE / (CAMERA_DISTANCE - placed.z);
    expect(placed.z).toBe(0.9);
    expect(placed.x * toScreenPlane).toBeCloseTo(3);
    expect(placed.y * toScreenPlane).toBeCloseTo(-2);
    expect(placed.radius * toScreenPlane).toBeCloseTo(0.5);
  });
});
