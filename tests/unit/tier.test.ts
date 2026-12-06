import { describe, expect, it } from 'vitest';
import { MIN_FPS, TIER_CONFIG, downgrade, selectTier } from '../../src/hero/tier';

const desktop = { webgl: true, width: 1440, cores: 8, coarsePointer: false };

describe('selectTier', () => {
  it('falls back without WebGL', () => {
    expect(selectTier({ ...desktop, webgl: false })).toBe('fallback');
  });
  it('picks light on narrow screens', () => {
    expect(selectTier({ ...desktop, width: 899 })).toBe('light');
  });
  it('picks light on touch devices', () => {
    expect(selectTier({ ...desktop, coarsePointer: true })).toBe('light');
  });
  it('picks light on 4 cores or fewer', () => {
    expect(selectTier({ ...desktop, cores: 4 })).toBe('light');
  });
  it('picks full on a capable desktop', () => {
    expect(selectTier(desktop)).toBe('full');
  });
});

describe('downgrade', () => {
  it('steps full → light → fallback → fallback', () => {
    expect(downgrade('full')).toBe('light');
    expect(downgrade('light')).toBe('fallback');
    expect(downgrade('fallback')).toBe('fallback');
  });
});

describe('tier config', () => {
  it('matches the spec values', () => {
    expect(MIN_FPS).toBe(40);
    expect(TIER_CONFIG.full).toEqual({ cap: 18, maxDpr: 2, glassBubbles: true });
    expect(TIER_CONFIG.light).toEqual({ cap: 10, maxDpr: 1.5, glassBubbles: false });
  });
});
