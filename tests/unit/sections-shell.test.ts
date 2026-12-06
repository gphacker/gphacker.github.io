// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { findPhone } from '../../src/content/phone';
import type { Resume, SiteContent } from '../../src/content/schema';
import { renderContact } from '../../src/sections/contact';
import { renderNav } from '../../src/sections/nav';
import { renderResumeMenu } from '../../src/sections/resume-menu';
import { el } from '../../src/ui/dom';
import { getContent } from '../../src/content/load';

const backend: Resume = { label: 'Java Backend Engineer', file: 'resumes/java-backend.pdf', blurb: 'Backend roles' };
const fullStack: Resume = { label: 'Full Stack Engineer', file: 'resumes/full-stack.pdf', blurb: 'Angular roles' };

describe('el', () => {
  it('renders markup-looking text literally', () => {
    expect(el('p', { text: '<b>&</b>' }).innerHTML).toBe('&lt;b&gt;&amp;&lt;/b&gt;');
  });

  it('skips falsy children', () => {
    const node = el('div', {}, [null, false, el('span', { text: 'x' })]);
    expect(node.children).toHaveLength(1);
  });
});

describe('renderResumeMenu', () => {
  it('returns null for zero résumés', () => {
    expect(renderResumeMenu([], 'down')).toBeNull();
  });

  it('renders one résumé as a direct download link', () => {
    const node = renderResumeMenu([backend], 'down');
    expect(node?.tagName).toBe('A');
    expect(node?.getAttribute('href')).toBe('/resumes/java-backend.pdf');
    expect(node?.hasAttribute('download')).toBe(true);
  });

  it('opens and closes a menu for two résumés', () => {
    const node = renderResumeMenu([backend, fullStack], 'up');
    expect(node).not.toBeNull();
    document.body.append(node as HTMLElement);
    const button = node?.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(node?.querySelectorAll('a[download]')).toHaveLength(2);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    document.body.click();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('nav and contact', () => {
  const content: SiteContent = getContent();

  it('nav links to every section', () => {
    const hrefs = [...renderNav(content).querySelectorAll('ul a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['#work', '#agents', '#experience', '#skills', '#contact']);
  });

  it('contact shows email, LinkedIn and GitHub and no phone number', () => {
    const node = renderContact(content);
    expect(node.id).toBe('contact');
    const hrefs = [...node.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toContain(`mailto:${content.profile.email}`);
    expect(hrefs).toContain(content.profile.links.linkedin);
    expect(hrefs).toContain(content.profile.links.github);
    expect(findPhone(node.textContent ?? '')).toBeNull();
  });
});
