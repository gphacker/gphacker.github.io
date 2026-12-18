import type { Certification, SiteContent } from '../content/schema';
import { el, externalLink } from '../ui/dom';
import { sectionShell } from '../ui/section';

function card(cert: Certification): HTMLElement {
  const badge = el('span', { class: 'b', text: cert.badge.label, attrs: { 'aria-hidden': 'true' } });
  badge.style.setProperty('--badge', cert.badge.color);
  return el('li', { class: 'cert' }, [
    badge,
    el('div', {}, [
      el('h3', { text: cert.name }),
      el('span', { text: cert.issuer }),
      cert.verifyUrl ? externalLink(cert.verifyUrl, 'Verify ↗', 'verify') : null,
    ]),
  ]);
}

/** All six certifications as small cards, in the owner's order. A card links out only when it can be verified. */
export function renderCertifications(content: SiteContent): HTMLElement {
  return sectionShell('certifications', content.sections.certifications, [el('ul', { class: 'certs' }, content.certifications.map(card))]);
}
