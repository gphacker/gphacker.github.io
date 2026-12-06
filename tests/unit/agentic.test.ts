// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderAgentic } from '../../src/sections/agentic';

const replay = getContent().agentReplay;

function mockReducedMotion(reduce: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }));
}

afterEach(() => vi.unstubAllGlobals());

describe('renderAgentic', () => {
  it('labels the terminal as an illustrative replay, with its caption', () => {
    mockReducedMotion(false);
    const node = renderAgentic(replay);
    expect(node.id).toBe('agents');
    expect(node.querySelector('.term .badge')?.textContent).toBe('Illustrative replay');
    expect(node.querySelector('.caption')?.textContent).toBe(replay.caption);
  });

  it('renders one line per replay line, styled by kind', () => {
    mockReducedMotion(false);
    const lines = renderAgentic(replay).querySelectorAll('.term .ln');
    expect(lines).toHaveLength(replay.lines.length);
    const okIndex = replay.lines.findIndex((l) => l.kind === 'ok');
    expect(lines[okIndex]?.querySelector('.c-ok')).not.toBeNull();
    expect(lines[okIndex]?.textContent).toContain(replay.lines[okIndex]?.text);
  });

  it('links a chip only when it has a url', () => {
    mockReducedMotion(false);
    const chips = renderAgentic(replay).querySelectorAll('.chips > *');
    expect(chips).toHaveLength(replay.chips.length);
    replay.chips.forEach((chip, i) => {
      expect(chips[i]?.tagName).toBe(chip.url ? 'A' : 'DIV');
    });
  });

  it('shows every line immediately under reduced motion', () => {
    mockReducedMotion(true);
    expect(renderAgentic(replay).querySelector('.term')?.classList.contains('play')).toBe(true);
  });
});
