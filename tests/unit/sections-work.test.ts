// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import type { Project } from '../../src/content/schema';
import { renderCaseStudy } from '../../src/sections/case-study';
import { renderEarlier } from '../../src/sections/earlier';
import { renderExperience } from '../../src/sections/experience';

const content = getContent();
const featured = content.projects.find((p) => p.kind === 'featured') as Project;

function hrefs(node: HTMLElement): string[] {
  return [...node.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '');
}

describe('renderCaseStudy', () => {
  it('renders four stories and the thinking card from real content', () => {
    const node = renderCaseStudy(featured, null);
    expect(node.id).toBe('work');
    expect(node.querySelectorAll('.story:not(.think)')).toHaveLength(4);
    expect(node.querySelectorAll('.story.think')).toHaveLength(1);
    expect(node.querySelector('.story dl dt')?.textContent).toBe('Problem');
  });

  it('renders no story cards and no empty headings without stories or thinking', () => {
    const bare: Project = { ...featured, stories: [], thinking: undefined };
    const node = renderCaseStudy(bare, null);
    expect(node.querySelectorAll('.story')).toHaveLength(0);
    expect(node.querySelector('.stories')).toBeNull();
    for (const h of node.querySelectorAll('h2, h3')) expect(h.textContent?.trim()).not.toBe('');
  });

  it('puts the visual in its slot', () => {
    const visual = document.createElement('div');
    visual.className = 'test-visual';
    expect(renderCaseStudy(featured, visual).querySelector('.test-visual')).toBe(visual);
  });

  it('renders proof links that are all https and open safely', () => {
    const node = renderCaseStudy(featured, null);
    expect(hrefs(node)).toHaveLength(3);
    for (const a of node.querySelectorAll('a')) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\//);
      expect(a.getAttribute('rel')).toContain('noopener');
    }
  });

  it('renders markup-looking content literally', () => {
    const tricky: Project = { ...featured, summary: '<img src=x onerror=alert(1)> & more' };
    const node = renderCaseStudy(tricky, null);
    expect(node.querySelector('img')).toBeNull();
    expect(node.textContent).toContain('<img src=x onerror=alert(1)> & more');
  });
});

describe('renderEarlier', () => {
  it('renders only college projects, linking only where a link exists', () => {
    const node = renderEarlier(content.projects);
    expect(node.id).toBe('earlier');
    const cards = node.querySelectorAll('.earlier > .glass');
    expect(cards).toHaveLength(2);
    expect(cards[0]?.querySelectorAll('a')).toHaveLength(1);
    expect(cards[1]?.querySelectorAll('a')).toHaveLength(0);
    expect(hrefs(node).every((h) => h.startsWith('https://'))).toBe(true);
  });
});

describe('renderExperience', () => {
  it('renders the role and six highlights', () => {
    const node = renderExperience(content.experience);
    expect(node.id).toBe('experience');
    expect(node.querySelectorAll('.hl > div')).toHaveLength(6);
  });
});
