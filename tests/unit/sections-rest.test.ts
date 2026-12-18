// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { findPhone } from '../../src/content/phone';
import { renderAbout } from '../../src/sections/about';
import { renderCertifications } from '../../src/sections/certifications';
import { renderContact, renderFooter } from '../../src/sections/contact';
import { renderHero } from '../../src/sections/hero';
import { renderJourney } from '../../src/sections/journey';
import { renderNav } from '../../src/sections/nav';
import { renderProjects } from '../../src/sections/projects';
import { renderSkills } from '../../src/sections/skills';

const content = getContent();
const texts = (root: ParentNode, sel: string): string[] => [...root.querySelectorAll(sel)].map((n) => n.textContent ?? '');

describe('renderJourney', () => {
  const root = renderJourney(content);
  it('journey lists five entries newest first with places on their own line', () => {
    expect(root.id).toBe('journey');
    expect(root.classList.contains('band')).toBe(true);
    expect(texts(root, 'ol.timeline > li .period')).toEqual(['Dec 2026', 'Jul 2024 – Dec 2026', '2020 – 2024', '2018 – 2020', '2018']);
    const items = [...root.querySelectorAll('ol.timeline > li')];
    expect(texts(items[3]!, 'small.place')).toEqual(['Gurazala, Guntur, Andhra Pradesh']);
    expect(texts(items[4]!, 'small.place')).toEqual(['Gurazala, Guntur, Andhra Pradesh']);
    expect(items[0]!.querySelector('small.place')).toBeNull();
    expect(items[4]!.querySelector('.detail')?.textContent).toContain('School Pupil Leader (SPL)');
    expect(texts(root, '.badge')).toEqual(['AI', 'QT', 'RE', 'JB', 'AK']);
  });
});

describe('renderCertifications', () => {
  const root = renderCertifications(content);
  it('certifications show all six cards in order and no link without a verify URL', () => {
    expect(texts(root, '.cert h3')).toEqual([
      'AWS Academy Graduate',
      'DSA using Python, Silver Medal',
      'Java Full Stack',
      '4-star Problem Solving & Python',
      'Database Management Systems',
      'Data Science for Engineers',
    ]);
    const withUrl = content.certifications.filter((c) => c.verifyUrl).length;
    expect(root.querySelectorAll('.cert a').length).toBe(withUrl);
    expect(root.querySelector<HTMLElement>('.cert .b')!.style.getPropertyValue('--badge')).toBe('#b45309');
  });
});

describe('renderContact', () => {
  it('contact links: mailto, LinkedIn, GitHub, résumé', () => {
    const root = renderContact(content);
    expect(root.classList.contains('band')).toBe(true);
    expect([...root.querySelectorAll('.cta a')].map((a) => a.getAttribute('href'))).toEqual([
      'mailto:naveengollapalli100@gmail.com',
      'https://linkedin.com/in/naveengp',
      'https://github.com/gphacker',
      '/resumes/backend-genai.pdf',
    ]);
  });
  it('footer names the owner and the current year', () => {
    expect(renderFooter(content).textContent).toBe(`© ${new Date().getFullYear()} Venkata Naveen Kumar Gollapalli`);
  });
});

describe('the whole page', () => {
  document.body.replaceChildren(
    renderNav(content),
    renderHero(content),
    renderAbout(content),
    renderSkills(content),
    renderProjects(content),
    renderJourney(content),
    renderCertifications(content),
    renderContact(content),
    renderFooter(content),
  );
  it('inline styles only carry custom properties', () => {
    for (const node of document.querySelectorAll<HTMLElement>('[style]')) {
      const decls = (node.getAttribute('style') ?? '').split(';').map((d) => d.trim()).filter(Boolean);
      for (const d of decls) expect(d.startsWith('--')).toBe(true);
    }
  });
  it('the rendered page text has no phone number', () => {
    expect(findPhone(document.body.textContent ?? '')).toBeNull();
  });
});
