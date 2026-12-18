import type { SiteContent } from '../content/schema';
import { el, externalLink } from '../ui/dom';
import { anchorLink, resumeLink } from '../ui/section';
import { buildSentence } from './typing';

/** "Venkata Naveen Kumar <em>Gollapalli</em>": the surname gets the gradient. */
function nameHeading(fullName: string, surname: string): HTMLHeadingElement {
  const given = fullName.endsWith(surname) ? fullName.slice(0, -surname.length) : `${fullName} `;
  return el('h1', { attrs: { id: 'hero-heading' } }, [document.createTextNode(given), el('em', { text: surname })]);
}

/** "Backend & Gen AI Engineer" with the ampersand in indigo. */
function title(text: string): HTMLParagraphElement {
  const [before, ...after] = text.split('&');
  if (after.length === 0) return el('p', { class: 'role title', text });
  return el('p', { class: 'role title' }, [
    document.createTextNode(before ?? ''),
    el('span', { class: 'amp', text: '&' }),
    document.createTextNode(after.join('&')),
  ]);
}

export function renderHero(content: SiteContent): HTMLElement {
  const { profile, sections } = content;
  return el('header', { class: 'hero', attrs: { id: 'top', 'aria-labelledby': 'hero-heading' } }, [
    el('canvas', { attrs: { id: 'space', 'aria-hidden': 'true' } }),
    el('div', { class: 'hero-card' }, [
      el('img', {
        class: 'avatar',
        attrs: { src: `/${profile.portrait.file}`, alt: profile.portrait.alt, width: '560', height: '560', fetchpriority: 'high', decoding: 'async' },
      }),
      el('p', { class: 'hello', text: sections.hero.hello }),
      nameHeading(profile.fullName, profile.surname),
      title(profile.title),
      el('p', { class: 'build' }, [
        el('span', { attrs: { 'aria-hidden': 'true' } }, [document.createTextNode('I build '), el('span', { class: 'typed', attrs: { id: 'typed' } })]),
        el('span', { class: 'sr', text: buildSentence(profile.builds) }),
      ]),
      el('div', { class: 'cta' }, [
        anchorLink('#projects', 'View my work ↓', 'btn primary'),
        anchorLink('#skills', 'Skills ↓'),
        externalLink(profile.links.github, 'GitHub ↗', 'btn'),
        resumeLink(content),
      ]),
    ]),
    el('p', { class: 'hint mono', text: sections.hero.hint, attrs: { 'aria-hidden': 'true' } }),
  ]);
}
