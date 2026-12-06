// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderFallback } from '../../src/hero/fallback';

function chip(name: string): { button: HTMLButtonElement; proof: HTMLElement } {
  const node = renderFallback(getContent());
  document.body.replaceChildren(node);
  const button = [...node.querySelectorAll('button')].find((b) => b.textContent === name) as HTMLButtonElement;
  return { button, proof: button.parentElement?.querySelector('.chip-proof') as HTMLElement };
}

describe('fallback chips', () => {
  it('stay open after a mouse press (focus, then click)', () => {
    const { button, proof } = chip('Angular');
    button.focus();
    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(proof.hidden).toBe(false);
  });

  it('close on a second click', () => {
    const { button } = chip('Angular');
    button.click();
    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});
