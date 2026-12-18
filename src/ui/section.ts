import type { SiteContent } from '../content/schema';
import { el, externalLink, type Child } from './dom';

export interface SectionHead {
  readonly eyebrow: string;
  readonly heading: string;
  readonly lead?: string;
}

/**
 * A page section on the shared 1120px grid: eyebrow, h2 (which labels the section) and optional lead.
 * Bands are the full-width dark navy sections.
 */
export function sectionShell(id: string, head: SectionHead, body: readonly Child[], opts: { band?: boolean } = {}): HTMLElement {
  const headingId = `${id}-h`;
  return el('section', { class: opts.band ? 'section band' : 'section', attrs: { id, 'aria-labelledby': headingId } }, [
    el('div', { class: 'wrap' }, [
      el('header', { class: 'section-head' }, [
        el('p', { class: 'kicker', text: head.eyebrow }),
        el('h2', { text: head.heading, attrs: { id: headingId } }),
        head.lead ? el('p', { class: 'sub', text: head.lead }) : null,
      ]),
      ...body,
    ]),
  ]);
}

/** Site-relative URL of the résumé PDF. */
export function resumeHref(content: SiteContent): string {
  return `/${content.profile.resumes[0]?.file ?? ''}`;
}

/** The résumé download, opened in a new tab like every other document link. */
export function resumeLink(content: SiteContent, className = 'btn'): HTMLAnchorElement {
  return externalLink(resumeHref(content), 'Résumé ↓', className);
}

/** An in-page link to a section anchor. */
export function anchorLink(href: `#${string}`, text: string, className = 'btn'): HTMLAnchorElement {
  return el('a', { class: className, text, attrs: { href } });
}
