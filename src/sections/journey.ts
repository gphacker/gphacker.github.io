import type { JourneyEntry, SiteContent } from '../content/schema';
import { el } from '../ui/dom';
import { sectionShell } from '../ui/section';

function entry(item: JourneyEntry, index: number): HTMLElement {
  return el('li', { class: index % 2 === 0 ? 'ev l' : 'ev r' }, [
    el('span', { class: 'badge', text: item.badge, attrs: { 'aria-hidden': 'true' } }),
    el('p', { class: 'period', text: item.period }),
    el('h3', { text: item.title }),
    el('p', { class: 'org' }, [document.createTextNode(item.org), item.place ? el('small', { class: 'place', text: item.place }) : null]),
    el('p', { class: 'detail', text: item.detail }),
  ]);
}

/** Experience and education, newest first, on one vertical line. */
export function renderJourney(content: SiteContent): HTMLElement {
  return sectionShell('journey', content.sections.journey, [el('ol', { class: 'timeline' }, content.journey.map(entry))], { band: true });
}
