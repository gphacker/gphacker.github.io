export type Tier = 'full' | 'light' | 'fallback';
export type SceneTier = Exclude<Tier, 'fallback'>;

export interface TierEnv {
  readonly webgl: boolean;
  /** WebGL runs on the CPU (SwiftShader, llvmpipe…): glass would freeze the page. */
  readonly softwareRenderer: boolean;
  readonly width: number;
  readonly cores: number;
  readonly coarsePointer: boolean;
}

export interface TierSettings {
  /** Most bubbles shown. */
  readonly cap: number;
  /** Device-pixel-ratio ceiling for the renderer. */
  readonly maxDpr: number;
  /** Real transmission glass on bubbles (expensive) vs. a cheap env-mapped shell. */
  readonly glassBubbles: boolean;
}

export const MIN_FPS = 40;
const LIGHT_MAX_WIDTH = 900;
const LIGHT_MAX_CORES = 4;

export const TIER_CONFIG: Readonly<Record<SceneTier, TierSettings>> = {
  full: { cap: 18, maxDpr: 2, glassBubbles: true },
  light: { cap: 10, maxDpr: 1.5, glassBubbles: false },
};

const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|softpipe|software|basic render driver/i;

export function isSoftwareRenderer(rendererName: string): boolean {
  return SOFTWARE_RENDERERS.test(rendererName);
}

export function selectTier(env: TierEnv): Tier {
  if (!env.webgl || env.softwareRenderer) return 'fallback';
  if (env.width < LIGHT_MAX_WIDTH || env.coarsePointer || env.cores <= LIGHT_MAX_CORES) return 'light';
  return 'full';
}

export function downgrade(tier: Tier): Tier {
  return tier === 'full' ? 'light' : 'fallback';
}

/** Reads the facts selectTier needs from the browser. */
export function readTierEnv(): TierEnv {
  let webgl = false;
  let rendererName = '';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    webgl = gl !== null;
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    rendererName = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  return {
    webgl,
    softwareRenderer: isSoftwareRenderer(rendererName),
    width: window.innerWidth,
    cores: navigator.hardwareConcurrency || LIGHT_MAX_CORES,
    coarsePointer: window.matchMedia?.('(pointer: coarse)').matches ?? false,
  };
}

/** Average frames per second over the next `frames` animation frames. */
export function probeFps(frames = 40): Promise<number> {
  return new Promise((resolve) => {
    let count = 0;
    let start = 0;
    const tick = (now: number): void => {
      if (count === 0) start = now;
      count += 1;
      if (count > frames) {
        const seconds = (now - start) / 1000;
        resolve(seconds > 0 ? frames / seconds : 60);
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
