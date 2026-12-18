import type { Skill, SiteContent } from '../content/schema';
import { el } from '../ui/dom';
import { sectionShell } from '../ui/section';

const TILE_PX = 86;
const GAP_PX = 8;

/**
 * Columns for a row of `count` tiles when `maxFit` fit across: the most that never leaves one tile
 * alone on the last line.
 */
export function bestColumns(count: number, maxFit: number): number {
  const floor = Math.min(count, 2);
  for (let c = Math.min(maxFit, count); c > floor; c--) {
    if (c === count || count % c !== 1) return c;
  }
  return Math.max(1, floor);
}

function tile(skill: Skill): HTMLButtonElement {
  const proofId = `proof-${skill.logo}`;
  return el('button', { class: 'ico', attrs: { type: 'button', 'aria-describedby': proofId } }, [
    el('span', { class: 'c' }, [el('img', { attrs: { src: `/logos/${skill.logo}.svg`, alt: '', width: '40', height: '40', loading: 'lazy', decoding: 'async' } })]),
    el('span', { class: 'name', text: skill.name }),
    el('span', { class: 'proof', text: skill.proof, attrs: { id: proofId, role: 'tooltip', 'aria-hidden': 'true' } }),
  ]);
}

export function renderSkills(content: SiteContent): HTMLElement {
  const rows = content.groups.map((group) =>
    el('div', { class: 'srow' }, [
      el('div', { class: 'slabel' }, [el('h3', { text: group.label }), el('p', { text: group.blurb })]),
      el('div', { class: 'icons' }, content.skills.filter((s) => s.group === group.id).map(tile)),
    ]),
  );
  return sectionShell('skills', content.sections.skills, [el('div', { class: 'skill-rows' }, rows)], { band: true });
}

/** Keeps each desktop row free of a lone last tile as the width changes. Returns a cleanup. */
export function attachSkillColumns(root: HTMLElement): () => void {
  if (typeof ResizeObserver === 'undefined') return () => undefined;
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const grid = entry.target as HTMLElement;
      const fit = Math.max(1, Math.floor((entry.contentRect.width + GAP_PX) / (TILE_PX + GAP_PX)));
      grid.style.setProperty('--cols', String(bestColumns(grid.childElementCount, fit)));
    }
  });
  root.querySelectorAll('.icons').forEach((grid) => observer.observe(grid));
  return () => observer.disconnect();
}
