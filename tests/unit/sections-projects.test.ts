// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderProjects } from '../../src/sections/projects';

const root = renderProjects(getContent());
const tile = (id: string): HTMLElement => root.querySelector<HTMLElement>(`article[data-id="${id}"]`)!;
const hrefs = (id: string): string[] => [...tile(id).querySelectorAll('.links a')].map((a) => a.getAttribute('href') ?? '');

describe('renderProjects', () => {
  it('lead tile shows the cited answer and both repo links', () => {
    const lead = tile('local-doc-rag');
    expect(lead.classList.contains('lead')).toBe(true);
    expect(lead.querySelector('.answer')?.textContent).toContain('"Posted successfully or accepted"');
    expect(lead.querySelector('.answer sup')?.textContent).toBe('[2]');
    expect(lead.querySelectorAll('.nums > div')).toHaveLength(3);
    expect(hrefs('local-doc-rag')).toEqual(['https://github.com/gphacker/local-doc-rag', 'https://github.com/gphacker/local-doc-rag#how-it-works']);
    for (const a of root.querySelectorAll('.links a')) {
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
      expect(a.getAttribute('target')).toBe('_blank');
    }
  });

  it('tiles render unfiltered when filters are never attached', () => {
    expect([...root.querySelectorAll<HTMLElement>('article.tile')].filter((t) => !t.hidden)).toHaveLength(4);
  });

  it('ParikshaHub keeps its code, walkthrough and design write-up links', () => {
    expect(hrefs('parikshahub')).toEqual([
      'https://github.com/gphacker/parikshahub',
      'https://drive.google.com/file/d/1025j7Sj31CyUh1M2mobaL9nMA2u3jRhg/view',
      'https://github.com/gphacker/parikshahub/blob/main/docs/solution.md',
    ]);
    expect(tile('parikshahub').querySelectorAll('.seats i')).toHaveLength(98);
  });

  it('crop-yield renders without any link, the language project with one', () => {
    expect(hrefs('crop-yield')).toEqual([]);
    expect(tile('crop-yield').querySelector('.links')).toBeNull();
    expect(hrefs('inappropriate-language')).toEqual(['https://github.com/gphacker/AI-Based-Indentification-of-Inappropriate-Language']);
    expect([...tile('inappropriate-language').querySelectorAll('.chip')].map((c) => c.textContent)).toEqual(['hate speech', 'inappropriate', 'appropriate']);
  });

  it('has a labelled filter group with five pills', () => {
    const group = root.querySelector('.filters')!;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Filter projects');
    expect([...group.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Featured', 'All', 'Gen AI', 'Backend', 'ML']);
  });
});
