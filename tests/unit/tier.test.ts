import { afterEach, describe, expect, it, vi } from 'vitest';
import { MIN_FPS, TIER_CONFIG, downgrade, isSoftwareRenderer, probeFps, selectTier } from '../../src/hero/tier';

const desktop = { webgl: true, softwareRenderer: false, width: 1440, cores: 8, coarsePointer: false };

describe('selectTier', () => {
  it('falls back without WebGL', () => {
    expect(selectTier({ ...desktop, webgl: false })).toBe('fallback');
  });
  it('falls back on a software renderer (SwiftShader, llvmpipe)', () => {
    expect(selectTier({ ...desktop, softwareRenderer: true })).toBe('fallback');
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

describe('isSoftwareRenderer', () => {
  it.each(['Google SwiftShader', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', 'llvmpipe (LLVM 15.0.7, 256 bits)', 'Microsoft Basic Render Driver'])(
    'flags %s',
    (name) => expect(isSoftwareRenderer(name)).toBe(true),
  );
  it.each(['ANGLE (Intel, Mesa Intel(R) Graphics (RPL-P), OpenGL 4.6)', 'Apple M2', ''])('accepts %s', (name) => {
    expect(isSoftwareRenderer(name)).toBe(false);
  });
});

describe('probeFps', () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Fake rAF: the first `slow` frames take 120 ms (shader compilation), the rest 16 ms. */
  function stubFrames(slow: number): void {
    let now = 0;
    let frame = 0;
    vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => {
      now += frame++ < slow ? 120 : 16;
      queueMicrotask(() => cb(now));
      return frame;
    });
  }

  it('ignores the warm-up frames while shaders compile', async () => {
    stubFrames(15);
    expect(await probeFps()).toBeGreaterThan(55);
  });

  it('reports a genuinely slow device as slow', async () => {
    stubFrames(10_000);
    expect(await probeFps()).toBeLessThan(MIN_FPS);
  });
});
