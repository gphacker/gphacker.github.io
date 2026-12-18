// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import type { FilterId } from '../../src/content/schema';
import { applyFilter, matches } from '../../src/sections/filter';
import { renderProjects } from '../../src/sections/projects';

const { projects } = getContent();
const shown = (filter: FilterId): string[] => projects.filter((p) => matches(p, filter)).map((p) => p.id);

describe('matches', () => {
  it('featured shows local-doc-rag and parikshahub', () => {
    expect(shown('featured')).toEqual(['local-doc-rag', 'parikshahub']);
  });

  it('all shows four', () => {
    expect(shown('all')).toHaveLength(4);
  });

  it('genai and backend show one each, ml shows both college projects', () => {
    expect(shown('genai')).toEqual(['local-doc-rag']);
    expect(shown('backend')).toEqual(['parikshahub']);
    expect(shown('ml')).toEqual(['inappropriate-language', 'crop-yield']);
  });
});

describe('applyFilter', () => {
  it('only the active pill is pressed and hidden tiles are hidden', () => {
    const root = renderProjects(getContent());
    applyFilter(root, projects, 'ml');
    const pressed = (): string[] => [...root.querySelectorAll('.filters button[aria-pressed="true"]')].map((b) => b.textContent ?? '');
    const visible = (): string[] => [...root.querySelectorAll<HTMLElement>('article.tile')].filter((t) => !t.hidden).map((t) => t.dataset.id ?? '');
    expect(pressed()).toEqual(['ML']);
    expect(visible()).toEqual(['inappropriate-language', 'crop-yield']);
    expect(root.querySelector<HTMLElement>('[data-id="local-doc-rag"]')!.hidden).toBe(true);
    applyFilter(root, projects, 'all');
    expect(pressed()).toEqual(['All']);
    expect(visible()).toHaveLength(4);
  });
});
