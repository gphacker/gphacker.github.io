import type { Experience } from '../content/schema';
import { el, emHeading, kicker } from '../ui/dom';

function renderRole(role: Experience): HTMLElement {
  return el('div', { class: 'glass exp tilt' }, [
    el('div', { class: 'exp-head' }, [
      el('h3', { text: `${role.title} · ${role.company}` }),
      el('span', { class: 'when', text: `${role.period} · ${role.location}` }),
      el('p', { text: role.domain }),
    ]),
    el(
      'div',
      { class: 'hl' },
      role.highlights.map((h) => el('div', {}, [el('b', { text: h.value }), document.createTextNode(h.text)])),
    ),
  ]);
}

/** Section 03: compact by design; the site is about my own work, not my employer's. */
export function renderExperience(roles: readonly Experience[]): HTMLElement {
  return el('section', { class: 'block', attrs: { id: 'experience', 'aria-label': 'Experience' } }, [
    kicker('03', 'Experience'),
    emHeading('h2', 'h2', '2.5 years of ', 'production', ' backend.'),
    ...roles.map(renderRole),
  ]);
}
