import type { SiteContent } from '../content/schema';
import { el } from '../ui/dom';
import { anchorLink, resumeLink } from '../ui/section';

export function renderAbout(content: SiteContent): HTMLElement {
  const { about } = content.profile;
  return el('section', { class: 'section', attrs: { id: 'about', 'aria-labelledby': 'about-h' } }, [
    el('div', { class: 'wrap about' }, [
      el('figure', { class: 'about-photo' }, [
        el('img', { attrs: { src: `/${about.photo.file}`, alt: about.photo.alt, width: '560', height: '802', loading: 'lazy', decoding: 'async' } }),
        el('figcaption', { text: about.photo.caption }),
      ]),
      el('div', { class: 'about-text' }, [
        el('p', { class: 'kicker', text: content.sections.about.eyebrow }),
        el('h2', { text: about.heading, attrs: { id: 'about-h' } }),
        ...about.paragraphs.map((p) => el('p', { class: 'para', text: p })),
        el('ul', { class: 'facts' }, about.facts.map((f) => el('li', { class: 'fact' }, [el('b', { text: f.value }), el('span', { text: f.label })]))),
        el('div', { class: 'jump' }, [anchorLink('#skills', 'Skills'), anchorLink('#projects', 'Projects'), anchorLink('#journey', 'Journey'), resumeLink(content)]),
      ]),
    ]),
  ]);
}
