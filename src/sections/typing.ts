/** Hero "I build …" line: types each phrase, holds it, deletes it, moves on (spec §6.3). */
export const TYPE_MS = 55;
export const DELETE_MS = 28;
export const HOLD_MS = 1800;
export const GAP_MS = 300;

export interface TypingState {
  readonly phrase: number;
  readonly chars: number;
  readonly deleting: boolean;
}

/** The next frame of the typing line and how long to wait before the one after it. */
export function nextTyping(state: TypingState, phrases: readonly string[]): { state: TypingState; delayMs: number } {
  const length = phrases[state.phrase]?.length ?? 0;
  if (!state.deleting) {
    const chars = state.chars + 1;
    return chars >= length
      ? { state: { phrase: state.phrase, chars: length, deleting: true }, delayMs: HOLD_MS }
      : { state: { ...state, chars }, delayMs: TYPE_MS };
  }
  const chars = state.chars - 1;
  if (chars > 0) return { state: { ...state, chars }, delayMs: DELETE_MS };
  return { state: { phrase: (state.phrase + 1) % phrases.length, chars: 0, deleting: false }, delayMs: GAP_MS };
}

/** Shows the first phrase at once; animates unless reduced motion is on. Returns a stop function. */
export function startTyping(target: HTMLElement, phrases: readonly string[], reduced: boolean): () => void {
  const first = phrases[0] ?? '';
  target.textContent = first;
  if (reduced || phrases.length === 0) return () => undefined;
  let state: TypingState = { phrase: 0, chars: first.length, deleting: true };
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tick = (): void => {
    const next = nextTyping(state, phrases);
    state = next.state;
    target.textContent = (phrases[state.phrase] ?? '').slice(0, state.chars);
    timer = setTimeout(tick, next.delayMs);
  };
  timer = setTimeout(tick, HOLD_MS);
  return () => clearTimeout(timer);
}

/** "I build A, B, and C." from phrases that each end in a full stop. */
export function buildSentence(phrases: readonly string[]): string {
  const parts = phrases.map((p) => p.replace(/\.$/, ''));
  if (parts.length < 2) return `I build ${parts.join('')}.`;
  return `I build ${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}.`;
}
