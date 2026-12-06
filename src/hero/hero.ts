import type { SiteContent } from '../content/schema';
import { el } from '../ui/dom';
import { bubbleSkills, renderFallback } from './fallback';
import { renderHeroText, renderLegend } from './hero-text';
import type { BubbleSpec } from './layout';
import type { HeroScene } from './scene';
import { MIN_FPS, downgrade, probeFps, readTierEnv, selectTier, type SceneTier, type Tier } from './tier';

interface HeroDebug {
  tier: Tier;
  bubbleScreenPositions(): { name: string; x: number; y: number }[];
}

declare global {
  interface Window {
    __heroDebug?: HeroDebug;
  }
}

const TIP_OFFSET = 14;

function debugParams(): { enabled: boolean; tier: Tier | null; still: boolean } {
  const params = new URLSearchParams(window.location.search);
  const enabled = import.meta.env.MODE !== 'production' || params.has('debug');
  const forced = params.get('tier');
  const tier = enabled && (forced === 'full' || forced === 'light' || forced === 'fallback') ? forced : null;
  // `still`: name and backdrop only, used once to capture public/hero-fallback.webp.
  return { enabled, tier, still: enabled && params.has('still') };
}

/** Text list of bubble skills with proofs, for screen readers and search engines. */
function renderSkillText(content: SiteContent): HTMLElement {
  return el(
    'ul',
    { class: 'hero-skills sr-only', attrs: { 'aria-label': 'Core skills' } },
    bubbleSkills(content).map((s) => el('li', { text: `${s.name}: ${s.proof ?? ''}` })),
  );
}

function showTip(tip: HTMLElement, bubble: BubbleSpec | null, screen: { x: number; y: number }): void {
  if (!bubble) {
    tip.classList.remove('show');
    return;
  }
  const title = el('b', { text: bubble.name });
  title.style.color = bubble.color;
  tip.replaceChildren(title, el('span', { text: bubble.proof }));
  tip.style.left = `${screen.x}px`;
  tip.style.top = `${screen.y - bubble.radius * 40 - TIP_OFFSET}px`;
  tip.classList.add('show');
}

async function startScene(canvas: HTMLCanvasElement, content: SiteContent, tier: SceneTier, tip: HTMLElement): Promise<HeroScene> {
  const { createScene } = await import('./scene');
  return createScene(canvas, content, tier, (bubble, screen) => showTip(tip, bubble, screen));
}

/** Pauses rendering whenever the hero is off-screen. Returns a function that stops watching. */
function pauseOffscreen(root: HTMLElement, scene: HeroScene): () => void {
  if (typeof IntersectionObserver === 'undefined') return () => undefined;
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) scene.start();
    else scene.stop();
  });
  observer.observe(root);
  return () => observer.disconnect();
}

/**
 * Fills the hero: readable text first (every tier), then the 3D scene for full/light tiers.
 * Any failure (no WebGL, slow device, lost context, scene error) ends in the still fallback.
 */
export async function mountHero(root: HTMLElement, content: SiteContent): Promise<void> {
  const debug = debugParams();
  const labels = el('div', { class: 'labels', attrs: { 'aria-hidden': 'true' } });
  const tip = el('div', { class: 'tip', attrs: { 'aria-hidden': 'true' } });
  root.replaceChildren(renderLegend(content), renderHeroText(content), renderSkillText(content));

  const fallBack = (): void => {
    root.querySelector('canvas')?.remove();
    labels.remove();
    tip.remove();
    root.classList.add('is-fallback');
    if (!root.querySelector('.hero-fallback')) root.append(renderFallback(content)); // after the text: CTA comes first in Tab order
    if (debug.enabled) window.__heroDebug = { tier: 'fallback', bubbleScreenPositions: () => [] };
  };

  let tier: Tier = debug.tier ?? selectTier(readTierEnv());
  while (tier !== 'fallback') {
    const canvas = el('canvas', { attrs: { 'aria-hidden': 'true' } });
    root.prepend(canvas, labels, tip);
    let scene: HeroScene;
    try {
      const sceneContent = debug.still ? { ...content, skills: content.skills.map((s) => ({ ...s, bubble: false })) } : content;
      scene = await startScene(canvas, sceneContent, tier, tip);
    } catch {
      canvas.remove();
      tier = 'fallback';
      break;
    }
    let unwatch: () => void = () => undefined;
    canvas.addEventListener('webglcontextlost', () => {
      unwatch();
      scene.dispose();
      fallBack();
    });
    scene.start();
    const settled = debug.tier !== null || (await probeFps()) >= MIN_FPS;
    if (root.classList.contains('is-fallback')) return; // context lost while probing
    if (settled) {
      unwatch = pauseOffscreen(root, scene);
      if (debug.enabled) window.__heroDebug = { tier, bubbleScreenPositions: () => scene.bubbleScreenPositions() };
      return;
    }
    scene.dispose();
    canvas.remove();
    labels.replaceChildren();
    tier = downgrade(tier);
  }
  fallBack();
}
