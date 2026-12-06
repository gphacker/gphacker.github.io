import type { SiteContent } from '../content/schema';
import { el, emHeading, externalLink, kicker } from '../ui/dom';
import { renderResumeMenu } from './resume-menu';

export function renderContact(content: SiteContent): HTMLElement {
  const { profile } = content;
  const row = el('div', { class: 'row' }, [
    el('a', { class: 'btn primary', text: `✉ ${profile.email}`, attrs: { href: `mailto:${profile.email}` } }),
    externalLink(profile.links.linkedin, 'LinkedIn ↗', 'btn ghost'),
    externalLink(profile.links.github, 'GitHub ↗', 'btn ghost'),
    renderResumeMenu(profile.resumes, 'up'),
  ]);
  const card = el('div', { class: 'glass' }, [
    kicker('07', 'Contact'),
    emHeading('h2', '', "Let's build something ", 'correct', '.'),
    el('p', {
      text: `Open to Software Engineer, SDE and Agentic Developer roles. ${profile.availability}, ${profile.location}. The fastest way to reach me is email.`,
    }),
    row,
  ]);
  return el('section', { class: 'contact', attrs: { id: 'contact', 'aria-label': 'Contact' } }, [card]);
}
