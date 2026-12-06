import { describe, expect, it } from 'vitest';
import { FRAME_HEIGHT, MIN_GAP, layoutBubbles, radiusForLevel, type BubbleSpec, type Rect } from '../../src/hero/layout';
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

describe('radiusForLevel', () => {
  it('grows with level', () => {
    expect(radiusForLevel(1)).toBeCloseTo(0.33);
    expect(radiusForLevel(5)).toBeCloseTo(0.61);
    expect(radiusForLevel(4)).toBeGreaterThan(radiusForLevel(3));
  });
});
