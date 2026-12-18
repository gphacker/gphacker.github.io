// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderNav } from '../../src/sections/nav';
import { sectionShell } from '../../src/ui/section';

describe('renderNav', () => {
  it('has brand, five anchor links in order and a résumé link', () => {
    const nav = renderNav(getContent());
    expect(nav.id).toBe('nav');
    expect(nav.getAttribute('aria-label')).toBe('Main');
    expect(nav.querySelector('.brand')?.textContent).toBe('Naveen.Gollapalli');
    const anchors = [...nav.querySelectorAll('ul a[href^="#"]')].map((a) => a.getAttribute('href'));
    expect(anchors).toEqual(['#about', '#skills', '#projects', '#journey', '#contact']);
    const resume = nav.querySelector('a.pill')!;
    expect(resume.getAttribute('href')).toBe('/resumes/backend-genai.pdf');
    expect(resume.getAttribute('target')).toBe('_blank');
    expect(resume.getAttribute('rel')).toBe('noopener noreferrer');
  });
});

describe('sectionShell', () => {
  it('labels the section by its heading and adds band class when asked', () => {
    const plain = sectionShell('skills', { eyebrow: 'Skills', heading: 'What I build with', lead: 'Hover' }, []);
    expect(plain.getAttribute('aria-labelledby')).toBe('skills-h');
    expect(plain.querySelector('#skills-h')?.textContent).toBe('What I build with');
    expect(plain.querySelector('.sub')?.textContent).toBe('Hover');
    expect(plain.classList.contains('band')).toBe(false);
    const band = sectionShell('journey', { eyebrow: 'Journey', heading: 'Experience' }, [], { band: true });
    expect(band.classList.contains('band')).toBe(true);
    expect(band.querySelector('.sub')).toBeNull();
  });
});
