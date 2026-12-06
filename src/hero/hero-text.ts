import type { SiteContent } from '../content/schema';
import { renderResumeMenu } from '../sections/resume-menu';
import { el, externalLink } from '../ui/dom';

/** Splits "Venkata Naveen Kumar Gollapalli" into the part before the surname and the surname. */
function splitName(fullName: string, surname: string): [string, string] {
  const at = fullName.lastIndexOf(surname);
  return at > 0 ? [fullName.slice(0, at), surname] : [`${fullName} `, ''];
}

/** The hero's readable layer: always present, in every tier, above the 3D canvas. */
export function renderHeroText(content: SiteContent): HTMLElement {
  const { profile } = content;
  const [given, surname] = splitName(profile.fullName, profile.surname);
  return el('div', { class: 'hero-ui' }, [
    el('div', {}, [
      el('div', { class: 'kicker', text: profile.eyebrow }),
      el('h1', { attrs: { id: 'hero-heading' } }, [document.createTextNode(given), surname ? el('em', { text: surname }) : null]),
      el('p', { text: profile.oneLiner }),
      el('div', { class: 'avail', text: `${profile.availability} · ${profile.location}` }),
    ]),
    el('div', { class: 'cta' }, [
      el('a', { class: 'btn primary', text: 'See my work ↓', attrs: { href: '#work' } }),
      externalLink(profile.links.github, 'GitHub ↗', 'btn ghost'),
      renderResumeMenu(profile.resumes, 'down'),
    ]),
  ]);
}

/** Area colour legend shown over the hero. */
export function renderLegend(content: SiteContent): HTMLElement {
  return el(
    'div',
    { class: 'legend', attrs: { 'aria-hidden': 'true' } },
    content.areas.map((area) => {
      const dot = el('i');
      dot.style.background = area.color;
      return el('span', {}, [dot, document.createTextNode(area.label)]);
    }),
  );
}
