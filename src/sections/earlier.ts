import type { Project } from '../content/schema';
import { el, emHeading, externalLink, kicker } from '../ui/dom';

function renderCard(project: Project): HTMLElement {
  return el('article', { class: 'glass tilt' }, [
    el('div', { class: 'tagline', text: project.tagline.toUpperCase() }),
    el('h3', { text: project.title }),
    el('p', { text: project.summary }),
    project.stack.length > 0 && el('div', { class: 'stack' }, project.stack.map((s) => el('span', { class: 'pill', text: s }))),
    ...project.links.map((link) => externalLink(link.url, `${link.label} ↗`, 'link')),
  ]);
}

/** Section 04: college ML projects. Hidden when there are none. */
export function renderEarlier(projects: readonly Project[]): HTMLElement {
  const college = projects.filter((p) => p.kind === 'college');
  return el('section', { class: 'block', attrs: { id: 'earlier', 'aria-label': 'Earlier work' } }, [
    kicker('04', 'Earlier work · college'),
    emHeading('h2', 'h2 h2-sm', 'Where I started: ', 'machine learning', '.'),
    el('div', { class: 'earlier' }, college.map(renderCard)),
  ]);
}
