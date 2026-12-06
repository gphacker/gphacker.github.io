import type { Area, Skill } from '../content/schema';
import { el, kicker } from '../ui/dom';

function renderGroup(area: Area, skills: readonly Skill[]): HTMLElement {
  const dot = el('i', { attrs: { 'aria-hidden': 'true' } });
  dot.style.background = area.color; // CSSOM, allowed under a strict style-src CSP
  return el('div', { class: 'glass' }, [
    el('h3', {}, [dot, document.createTextNode(area.label)]),
    el('ul', {}, skills.map((s) => el('li', { text: s.name }))),
  ]);
}

/** Section 05: every skill in skills.json, grouped by area in content order. Empty areas are skipped. */
export function renderSkillsList(areas: readonly Area[], skills: readonly Skill[]): HTMLElement {
  const groups = areas
    .map((area) => ({ area, members: skills.filter((s) => s.area === area.id) }))
    .filter((g) => g.members.length > 0)
    .map((g) => renderGroup(g.area, g.members));
  return el('section', { class: 'block', attrs: { id: 'skills', 'aria-label': 'All skills' } }, [
    kicker('05', 'All skills'),
    el('h2', { class: 'h2 h2-sm', text: 'Everything I work with.' }),
    el('div', { class: 'skill-groups' }, groups),
  ]);
}
