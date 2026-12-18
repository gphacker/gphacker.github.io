// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DELETE_MS, GAP_MS, HOLD_MS, TYPE_MS, nextTyping, startTyping } from '../../src/sections/typing';

const phrases = ['abc.', 'de.'];

describe('nextTyping', () => {
  it('types forward one character per step at 55ms', () => {
    expect(TYPE_MS).toBe(55);
    expect(nextTyping({ phrase: 0, chars: 0, deleting: false }, phrases)).toEqual({ state: { phrase: 0, chars: 1, deleting: false }, delayMs: 55 });
  });

  it('holds 1800ms when a phrase is complete then starts deleting', () => {
    expect(HOLD_MS).toBe(1800);
    const full = nextTyping({ phrase: 0, chars: 3, deleting: false }, phrases);
    expect(full).toEqual({ state: { phrase: 0, chars: 4, deleting: true }, delayMs: 1800 });
    expect(nextTyping(full.state, phrases)).toEqual({ state: { phrase: 0, chars: 3, deleting: true }, delayMs: DELETE_MS });
  });

  it('deletes at 28ms and moves to the next phrase after a 300ms gap', () => {
    expect([DELETE_MS, GAP_MS]).toEqual([28, 300]);
    expect(nextTyping({ phrase: 0, chars: 2, deleting: true }, phrases)).toEqual({ state: { phrase: 0, chars: 1, deleting: true }, delayMs: 28 });
    expect(nextTyping({ phrase: 0, chars: 1, deleting: true }, phrases)).toEqual({ state: { phrase: 1, chars: 0, deleting: false }, delayMs: 300 });
  });

  it('wraps from the last phrase to the first', () => {
    expect(nextTyping({ phrase: 1, chars: 1, deleting: true }, phrases).state).toEqual({ phrase: 0, chars: 0, deleting: false });
  });
});

describe('startTyping', () => {
  afterEach(() => vi.useRealTimers());

  it('shows the first phrase at once, then starts deleting after the hold', () => {
    vi.useFakeTimers();
    const target = document.createElement('span');
    const stop = startTyping(target, phrases, false);
    expect(target.textContent).toBe('abc.');
    vi.advanceTimersByTime(HOLD_MS);
    expect(target.textContent).toBe('abc');
    stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('reduced motion shows the first phrase and schedules nothing', () => {
    vi.useFakeTimers();
    const target = document.createElement('span');
    startTyping(target, phrases, true);
    expect(target.textContent).toBe('abc.');
    expect(vi.getTimerCount()).toBe(0);
  });
});
