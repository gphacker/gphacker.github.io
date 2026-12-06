import type { Project } from '../content/schema';
import { el } from '../ui/dom';
import { prefersReducedMotion } from '../ui/motion';

type Blueprint = NonNullable<Project['blueprint']>;

const SVG_NS = 'http://www.w3.org/2000/svg';
const COLUMNS = 3;
const CELL_X = 110;
const CELL_Y = 110;
const ORIGIN = 60;
const NODE_W = 74;
const NODE_H = 50;
const UI_COLUMNS = 2;
const EVENT_SECONDS = 5;
let blueprintCount = 0;

interface Point {
  readonly x: number;
  readonly y: number;
}

/** Snake order: left→right on even rows, right→left on odd rows, so the event path never crosses itself. */
function serviceCentre(index: number): Point {
  const row = Math.floor(index / COLUMNS);
  const col = index % COLUMNS;
  const snakeCol = row % 2 === 0 ? col : COLUMNS - 1 - col;
  return { x: ORIGIN + snakeCol * CELL_X, y: ORIGIN + row * CELL_Y };
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function eventDot(color: string, motion: Record<string, string>, pathId: string | null): SVGCircleElement {
  const dot = svg('circle', { r: '5', fill: color });
  const animate = svg('animateMotion', { repeatCount: 'indefinite', ...motion });
  if (pathId) animate.append(svg('mpath', { href: `#${pathId}` }));
  dot.append(animate);
  return dot;
}

function renderEventLayer(points: readonly Point[], hot: Point | null, animated: boolean): SVGSVGElement {
  const pathId = `bp-path-${++blueprintCount}`;
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
  const layer = svg('svg', { viewBox: '0 0 340 340', 'aria-hidden': 'true' });
  layer.append(svg('path', { id: pathId, d, fill: 'none', stroke: 'rgba(140,190,255,.35)', 'stroke-dasharray': '4 5' }));
  if (!animated) return layer;
  layer.append(
    eventDot('#6fd3ff', { dur: `${EVENT_SECONDS}s` }, pathId),
    eventDot('#6fd3ff', { dur: `${EVENT_SECONDS}s`, begin: `-${EVENT_SECONDS / 2}s` }, pathId),
  );
  // The duplicate callback: a pink event that arrives at the hot service, and is absorbed there.
  if (hot) layer.append(eventDot('#ff7a9a', { dur: '1.6s', path: `M${hot.x - 90} ${hot.y} L${hot.x - NODE_W / 2 - 4} ${hot.y}` }, null));
  return layer;
}

function placed(className: string, text: string, left: number, top: number): HTMLElement {
  const node = el('div', { class: className, text });
  node.style.left = `${left}px`;
  node.style.top = `${top}px`;
  return node;
}

/** Three stacked glass planes (data, services, UI) with events flowing between services. */
export function renderBlueprint(blueprint: Blueprint): HTMLElement {
  const animated = !prefersReducedMotion();
  const centres = blueprint.services.map((_, i) => serviceCentre(i));
  const hotIndex = blueprint.services.indexOf(blueprint.hot);
  const nodes = blueprint.services.map((name, i) => {
    const c = centres[i] as Point;
    return placed(i === hotIndex ? 'node hot' : 'node', name, c.x - NODE_W / 2, c.y - NODE_H / 2);
  });
  const chips = blueprint.ui.map((name, i) => placed('ui-chip', name, 30 + (i % UI_COLUMNS) * 140, 40 + Math.floor(i / UI_COLUMNS) * 70));

  const iso = el('div', { class: 'iso' }, [
    el('div', { class: 'layer l1' }, [el('span', { class: 'lbl', text: `DATA · ${blueprint.data.join(' · ')}` })]),
    el('div', { class: 'layer l2' }, [
      renderEventLayer(centres, hotIndex >= 0 ? (centres[hotIndex] as Point) : null, animated),
      ...nodes,
      el('span', { class: 'lbl', text: 'SERVICES · events & queues' }),
    ]),
    el('div', { class: 'layer l3' }, [...chips, el('span', { class: 'lbl', text: 'UI' })]),
  ]);
  const wrap = el('div', { class: 'iso-wrap' }, [iso]);
  const label = `Architecture: data layer (${blueprint.data.join(', ')}); services ${blueprint.services.join(', ')} talking only through events and queues; user interfaces ${blueprint.ui.join(', ')}. A duplicate event arriving at ${blueprint.hot} is absorbed, not processed twice.`;
  const stage = el('div', { class: 'iso-stage', attrs: { role: 'img', 'aria-label': label } }, [wrap]);
  stage.addEventListener('pointermove', (event) => {
    if (!animated) return;
    const r = stage.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    wrap.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`;
  });
  stage.addEventListener('pointerleave', () => {
    wrap.style.transform = '';
  });
  return stage;
}
