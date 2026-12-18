import type { SiteContent } from '../content/schema';
import { el } from '../ui/dom';
import { resumeLink } from '../ui/section';

const LINKS = [
  ['#about', 'About'],
  ['#skills', 'Skills'],
  ['#projects', 'Projects'],
  ['#journey', 'Journey'],
  ['#contact', 'Contact'],
] as const;

/** Brand with an indigo dot: "Naveen.Gollapalli". */
function brand(text: string): HTMLAnchorElement {
  const [first, ...rest] = text.split('.');
  return el('a', { class: 'brand', attrs: { href: '#top' } }, [
    document.createTextNode(first ?? text),
    rest.length ? el('span', { text: '.' }) : null,
    rest.length ? document.createTextNode(rest.join('.')) : null,
  ]);
}

export function renderNav(content: SiteContent): HTMLElement {
  const items = LINKS.map(([href, text]) => el('li', {}, [el('a', { text, attrs: { href } })]));
  return el('nav', { attrs: { id: 'nav', 'aria-label': 'Main' } }, [
    el('div', { class: 'wrap' }, [
      brand(content.sections.nav.brand),
      el('ul', {}, [...items, el('li', { class: 'keep' }, [resumeLink(content, 'pill')])]),
    ]),
  ]);
}

const SOLID_AT = 0.4;

/** The nav turns solid once less than 40% of the hero is in view. Returns a cleanup. */
export function attachNavState(nav: HTMLElement, hero: HTMLElement): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    nav.classList.add('solid');
    return () => undefined;
  }
  const observer = new IntersectionObserver(
    ([entry]) => nav.classList.toggle('solid', !!entry && entry.intersectionRatio < SOLID_AT),
    { threshold: [0, SOLID_AT, 1] },
  );
  observer.observe(hero);
  return () => observer.disconnect();
}
