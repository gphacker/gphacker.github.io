import type { Education } from '../content/schema';
import { el, kicker } from '../ui/dom';

type Certification = Education['certifications'][number];

function renderBadge(cert: Certification): HTMLElement {
  const body = [el('div', {}, [document.createTextNode(cert.name), el('small', { text: cert.issuer })])];
  if (!cert.verifyUrl) return el('div', { class: 'b' }, body);
  return el(
    'a',
    { attrs: { href: cert.verifyUrl, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${cert.name}, ${cert.issuer}: verify` } },
    body,
  );
}

/** Section 06: degrees, leadership and certifications (linked only when verifiable). */
export function renderEducation(education: Education): HTMLElement {
  const degrees = education.degrees.map((d) =>
    el('div', { class: 'degree' }, [
      el('h3', { text: d.degree }),
      el('p', { text: `${d.school} · ${d.years}` }),
      el('p', { class: 'grade', text: d.grade }),
    ]),
  );
  return el('section', { class: 'block', attrs: { id: 'education', 'aria-label': 'Education and certifications' } }, [
    kicker('06', 'Education & certifications'),
    el('div', { class: 'edu' }, [
      el('div', { class: 'glass tilt' }, [...degrees, ...education.leadership.map((l) => el('p', { class: 'leadership', text: l }))]),
      education.certifications.length > 0 &&
        el('div', { class: 'glass' }, [el('div', { class: 'badges' }, education.certifications.map(renderBadge))]),
    ]),
  ]);
}
