// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderSkills } from '../../src/sections/skills';
import { attachTooltips } from '../../src/sections/tooltip';

describe('attachTooltips', () => {
  let root: HTMLElement;
  let tiles: HTMLButtonElement[];

  beforeEach(() => {
    document.body.replaceChildren();
    root = renderSkills(getContent());
    document.body.append(root, document.createElement('p'));
    attachTooltips(root);
    tiles = [...root.querySelectorAll<HTMLButtonElement>('.ico')];
  });

  const open = (): string[] => [...root.querySelectorAll('.ico.open .name')].map((n) => n.textContent ?? '');

  it('clicking a tile opens it and closes the previous one', () => {
    tiles[0]!.click();
    expect(open()).toEqual(['RAG']);
    tiles[1]!.click();
    expect(open()).toEqual(['LangChain']);
    tiles[1]!.click();
    expect(open()).toEqual([]);
  });

  it('Escape closes the open tile', () => {
    tiles[2]!.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(open()).toEqual([]);
  });

  it('clicking outside closes it', () => {
    tiles[0]!.click();
    document.querySelector('p')!.click();
    expect(open()).toEqual([]);
  });

  it('focus opens the tile', () => {
    tiles[3]!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(open()).toEqual(['Llama 3.2']);
  });
});
