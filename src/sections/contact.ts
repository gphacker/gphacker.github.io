import type { SiteContent } from '../content/schema';
import { el, externalLink } from '../ui/dom';
import { resumeLink, sectionShell } from '../ui/section';

/** The closing band: email first, then LinkedIn, GitHub and the résumé. */
export function renderContact(content: SiteContent): HTMLElement {
  const { email, links } = content.profile;
  const section = sectionShell(
    'contact',
    content.sections.contact,
    [
      el('div', { class: 'cta' }, [
        el('a', { class: 'btn primary', text: `✉ ${email}`, attrs: { href: `mailto:${email}` } }),
        externalLink(links.linkedin, 'LinkedIn ↗', 'btn'),
        externalLink(links.github, 'GitHub ↗', 'btn'),
        resumeLink(content),
      ]),
    ],
    { band: true },
  );
  section.classList.add('contact');
  return section;
}

export function renderFooter(content: SiteContent): HTMLElement {
  return el('footer', { class: 'foot', text: `© ${new Date().getFullYear()} ${content.profile.fullName}` });
}
