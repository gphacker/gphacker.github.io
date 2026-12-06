import type { AgentReplay } from '../content/schema';
import { el, kicker } from '../ui/dom';

/** Section 02: agentic engineering. Stage-1 version: heading and lead only (terminal comes in Task 13). */
export function renderAgentic(replay: AgentReplay): HTMLElement {
  return el('section', { class: 'block', attrs: { id: 'agents', 'aria-label': 'Agentic engineering' } }, [
    kicker('02', 'Agentic engineering'),
    el('h2', { class: 'h2', text: replay.heading }),
    el('p', { class: 'lead', text: replay.lead }),
  ]);
}
