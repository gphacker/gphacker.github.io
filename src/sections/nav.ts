import type { SiteContent } from '../content/schema';
import { el } from '../ui/dom';
import { renderResumeMenu } from './resume-menu';

const NAV_LINKS: ReadonlyArray<readonly [string, string]> = [
  ['#work', 'Work'],
  ['#agents', 'Agents'],
  ['#experience', 'Experience'],
  ['#skills', 'Skills'],
  ['#contact', 'Contact'],
];

export function renderNav(content: SiteContent): HTMLElement {
  const logo = el('a', { class: 'logo', attrs: { href: '#top', 'aria-label': `${content.profile.fullName}, back to top` } }, [
    document.createTextNode(content.profile.firstName),
    el('em', { text: '.gp' }),
  ]);
  const list = el(
    'ul',
    {},
    NAV_LINKS.map(([href, label]) => el('li', {}, [el('a', { text: label, attrs: { href } })])),
  );
  return el('nav', { class: 'top glass', attrs: { 'aria-label': 'Main' } }, [logo, list, renderResumeMenu(content.profile.resumes, 'down')]);
}
