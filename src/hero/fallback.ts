import type { SiteContent } from '../content/schema';
import { el } from '../ui/dom';

export const FALLBACK_IMAGE = '/hero-fallback.webp';

/** Bubble skills, strongest first: the same order the 3D hero uses. */
export function bubbleSkills(content: SiteContent): SiteContent['skills'] {
  return content.skills.filter((s) => s.bubble).slice().sort((a, b) => b.level - a.level || a.name.localeCompare(b.name));
}

function renderChip(name: string, proof: string, color: string): HTMLElement {
  const detail = el('span', { class: 'chip-proof', text: proof, attrs: { hidden: '' } });
  const button = el('button', { class: 'chip glass', attrs: { type: 'button', 'aria-expanded': 'false' } }, [el('i', { attrs: { 'aria-hidden': 'true' } }), el('b', { text: name })]);
  const dot = button.querySelector('i');
  if (dot) dot.style.background = color;
  const toggle = (open: boolean): void => {
    button.setAttribute('aria-expanded', String(open));
    detail.hidden = !open;
  };
  button.addEventListener('click', () => toggle(button.getAttribute('aria-expanded') !== 'true'));
  button.addEventListener('focus', () => toggle(true));
  button.addEventListener('blur', () => toggle(false));
  return el('li', {}, [button, detail]);
}

/** No-WebGL hero: a still of the glass name plus glass chips that reveal each skill's proof. */
export function renderFallback(content: SiteContent): HTMLElement {
  const colorOf = new Map(content.areas.map((a) => [a.id, a.color]));
  const image = el('img', {
    class: 'hero-still',
    attrs: { src: FALLBACK_IMAGE, alt: '', width: '1600', height: '900', decoding: 'async', fetchpriority: 'high' },
  });
  image.addEventListener('error', () => image.remove());
  return el('div', { class: 'hero-fallback' }, [
    image,
    el(
      'ul',
      { class: 'chips-fallback', attrs: { 'aria-label': 'Skills' } },
      bubbleSkills(content).map((s) => renderChip(s.name, s.proof ?? '', colorOf.get(s.area) ?? '#ffffff')),
    ),
  ]);
}
