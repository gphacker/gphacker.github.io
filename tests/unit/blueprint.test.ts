// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content/load';
import type { Project } from '../../src/content/schema';
import { renderBlueprint } from '../../src/sections/blueprint';

const blueprint = (getContent().projects.find((p) => p.kind === 'featured') as Project).blueprint as NonNullable<Project['blueprint']>;

function mockReducedMotion(reduce: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }));
}

afterEach(() => vi.unstubAllGlobals());

describe('renderBlueprint', () => {
  it('renders one node per service with exactly one hot node', () => {
    mockReducedMotion(false);
    const node = renderBlueprint(blueprint);
    expect(node.querySelectorAll('.node')).toHaveLength(6);
    const hot = node.querySelectorAll('.node.hot');
    expect(hot).toHaveLength(1);
    expect(hot[0]?.textContent).toBe('payments');
  });

  it('describes itself in text for screen readers', () => {
    mockReducedMotion(false);
    const node = renderBlueprint(blueprint);
    expect(node.getAttribute('role')).toBe('img');
    const label = node.getAttribute('aria-label') ?? '';
    for (const service of blueprint.services) expect(label).toContain(service);
  });

  it('animates events only when motion is allowed', () => {
    mockReducedMotion(false);
    expect(renderBlueprint(blueprint).querySelectorAll('animateMotion').length).toBeGreaterThan(0);
    mockReducedMotion(true);
    expect(renderBlueprint(blueprint).querySelectorAll('animateMotion')).toHaveLength(0);
  });

  it('lays out any number of services and UI chips', () => {
    mockReducedMotion(false);
    const node = renderBlueprint({ ...blueprint, services: ['a', 'b'], hot: 'b', ui: ['x'] });
    expect(node.querySelectorAll('.node')).toHaveLength(2);
    expect(node.querySelectorAll('.ui-chip')).toHaveLength(1);
  });
});
