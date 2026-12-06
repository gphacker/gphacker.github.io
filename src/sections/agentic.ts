import type { AgentReplay, ReplayLine } from '../content/schema';
import { el, kicker } from '../ui/dom';
import { onVisible, prefersReducedMotion } from '../ui/motion';

const LINE_GAP_SECONDS = 0.65;
const FIRST_LINE_SECONDS = 0.2;
const HIGHLIGHT_WORD = 'agents';

const PREFIX: Readonly<Record<ReplayLine['kind'], { text: string; class: string }>> = {
  prompt: { text: '❯ ', class: 'c-p' },
  plan: { text: '  plan   ', class: 'c-dim' },
  tool: { text: '  tool   ', class: 'c-t' },
  ok: { text: '  ✓ ', class: 'c-ok' },
  review: { text: '  review ', class: 'c-dim' },
};

/** Heading with the word "agents" in the gradient accent, if it appears. */
function renderHeading(text: string): HTMLElement {
  const at = text.indexOf(HIGHLIGHT_WORD);
  if (at < 0) return el('h2', { class: 'h2', text });
  return el('h2', { class: 'h2' }, [
    document.createTextNode(text.slice(0, at)),
    el('span', { text: HIGHLIGHT_WORD }),
    document.createTextNode(text.slice(at + HIGHLIGHT_WORD.length)),
  ]);
}

function renderChip(chip: AgentReplay['chips'][number]): HTMLElement {
  const body = el('div', {}, [el('b', { text: chip.title }), el('span', { text: chip.text })]);
  const icon = el('i', { text: chip.url ? '⇢' : '◆', attrs: { 'aria-hidden': 'true' } });
  if (!chip.url) return el('div', { class: 'glass tilt' }, [icon, body]);
  return el('a', { class: 'glass tilt', attrs: { href: chip.url, target: '_blank', rel: 'noopener noreferrer' } }, [icon, body]);
}

function renderLine(line: ReplayLine, index: number): HTMLElement {
  const prefix = PREFIX[line.kind];
  const node = el('span', { class: 'ln' }, [el('span', { class: prefix.class, text: prefix.text }), document.createTextNode(line.text)]);
  node.style.animationDelay = `${FIRST_LINE_SECONDS + index * LINE_GAP_SECONDS}s`;
  return node;
}

function renderTerminal(replay: AgentReplay): HTMLElement {
  const lines = replay.lines.map(renderLine);
  const caretLine = el('span', { class: 'ln-caret' }, [el('span', { class: 'c-p', text: '❯ ' }), el('span', { class: 'caret' })]);
  caretLine.style.animationDelay = `${FIRST_LINE_SECONDS + lines.length * LINE_GAP_SECONDS}s`;
  const pre = el('pre', {}, lines.flatMap((line) => [line, document.createTextNode('\n')]).concat(caretLine));
  const dots = ['#ff6b6b', '#ffd166', '#06d6a0'].map((color) => {
    const dot = el('i');
    dot.style.background = color;
    return dot;
  });
  const bar = el('div', { class: 'bar', attrs: { 'aria-hidden': 'true' } }, [...dots, el('span', { text: 'agent · parikshahub' }), el('span', { class: 'badge', text: replay.label })]);
  return el('div', { class: 'glass term', attrs: { role: 'figure', 'aria-label': `${replay.label} of an agent session` } }, [bar, pre]);
}

/** Section 02: how I build with agents, and a labelled illustrative replay of a session. */
export function renderAgentic(replay: AgentReplay): HTMLElement {
  const term = renderTerminal(replay);
  const stage = el('div', { class: 'term-stage' }, [term, el('p', { class: 'caption', text: replay.caption })]);
  if (prefersReducedMotion()) term.classList.add('play');
  else onVisible(term, () => term.classList.add('play'));
  stage.addEventListener('pointermove', (event) => {
    if (prefersReducedMotion()) return;
    const r = stage.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    term.style.transform = `rotateY(${-14 + x * 12}deg) rotateX(${5 - y * 8}deg)`;
  });
  stage.addEventListener('pointerleave', () => {
    term.style.transform = '';
  });
  return el('section', { class: 'block', attrs: { id: 'agents', 'aria-label': 'Agentic engineering' } }, [
    el('div', { class: 'agentic' }, [
      el('div', {}, [kicker('02', 'Agentic engineering'), renderHeading(replay.heading), el('p', { class: 'lead', text: replay.lead }), el('div', { class: 'chips' }, replay.chips.map(renderChip))]),
      stage,
    ]),
  ]);
}
