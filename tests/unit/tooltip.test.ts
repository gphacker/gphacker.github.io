// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderSkills } from '../../src/sections/skills';
import { attachTooltips, proofShift } from '../../src/sections/tooltip';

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

describe('proofShift', () => {
  it('pulls a bubble at the right edge back inside the margin', () => {
    // centre 340, width 180 → 250..430; right limit 375 - 8 = 367 → shift -63
    expect(proofShift(340, 180, 375)).toBe(-63);
  });
  it('pushes a bubble at the left edge back inside the margin', () => {
    expect(proofShift(40, 180, 375)).toBe(58);
  });
  it('leaves a bubble that fits alone', () => {
    expect(proofShift(187, 180, 375)).toBe(0);
  });
});

describe('closing on touch', () => {
  it('a press outside closes the open bubble even when no click follows', () => {
    document.body.replaceChildren();
    const root = renderSkills(getContent());
    const outside = document.createElement('p');
    document.body.append(root, outside);
    attachTooltips(root);
    root.querySelector<HTMLButtonElement>('.ico')!.click();
    expect(root.querySelectorAll('.ico.open')).toHaveLength(1);
    outside.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(root.querySelectorAll('.ico.open')).toHaveLength(0);
  });
});
