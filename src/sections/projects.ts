import type { Project, SiteContent, Visual } from '../content/schema';
import { el, externalLink } from '../ui/dom';
import { sectionShell } from '../ui/section';

const SVG = 'http://www.w3.org/2000/svg';
const SEATS = 98;
const FILLED_EVERY = 9;

function svgEl(tag: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

/** Seven points and their trend line: a small regression plot. */
function regressionPlot(): SVGElement {
  const svg = svgEl('svg', { viewBox: '0 0 240 150', width: '240', height: '150', 'aria-hidden': 'true' });
  const dots = svgEl('g', { fill: '#10b981', opacity: '.7' });
  for (const [cx, cy] of [[40, 110], [70, 96], [96, 84], [124, 70], [150, 62], [178, 44], [204, 34]]) {
    dots.append(svgEl('circle', { cx: String(cx), cy: String(cy), r: '5' }));
  }
  svg.append(dots, svgEl('path', { d: 'M30 118 L215 28', stroke: '#4f46e5', 'stroke-width': '3', fill: 'none' }));
  return svg;
}

function visual(v: Visual): HTMLElement {
  switch (v.kind) {
    case 'citation-preview':
      return el('div', { class: 'art art-rag', attrs: { 'aria-hidden': 'true' } }, [
        el('div', { class: 'doc' }, [
          el('b', { text: v.doc }),
          ...['', 'w80', 'hit', 'hit w70', '', 'w60', ''].map((mod) => el('i', { class: `ln ${mod}`.trim() })),
        ]),
        el('div', { class: 'answer mono' }, [
          el('span', { class: 'q', text: `Q: ${v.question}` }),
          el('span', { class: 'a' }, [document.createTextNode(`A: ${v.answer} `), el('sup', { class: 'cite', text: v.cite })]),
          el('span', { class: 'cite src', text: v.source }),
        ]),
      ]);
    case 'seat-grid':
      return el('div', { class: 'art art-px', attrs: { 'aria-hidden': 'true' } }, [
        el('div', { class: 'seats' }, Array.from({ length: SEATS }, (_, i) => el('i', { class: i % FILLED_EVERY === 4 ? 'f' : undefined }))),
      ]);
    case 'regression-plot':
      return el('div', { class: 'art art-ml', attrs: { 'aria-hidden': 'true' } }, [regressionPlot()]);
    case 'label-chips':
      return el('div', { class: 'art art-nlp', attrs: { 'aria-hidden': 'true' } }, [
        el('div', { class: 'chips' }, v.labels.map((label, i) => el('span', { class: `chip c${i % 3}`, text: label }))),
      ]);
  }
}

function tile(project: Project, lead: boolean): HTMLElement {
  return el('article', { class: lead ? 'tile lead' : 'tile', attrs: { 'data-id': project.id } }, [
    el('div', { class: 'tile-in' }, [
    visual(project.visual),
    el('div', { class: 'tile-body' }, [
      el('div', { class: 'tags' }, project.tags.map((t, i) => el('span', { class: i === 0 ? 'tag' : 'tag t2', text: t }))),
      el('h3', { text: project.title }),
      project.meta ? el('p', { class: 'meta', text: [project.meta, ...(project.stack ?? [])].join(' · ') }) : null,
      el('p', { text: project.summary }),
      project.stats?.length
        ? el('div', { class: 'nums' }, project.stats.map((s) => el('div', {}, [el('b', { text: s.value }), el('span', { text: s.label })])))
        : null,
      project.note ? el('p', { class: 'note', text: project.note }) : null,
      project.links.length ? el('div', { class: 'links' }, project.links.map((l) => externalLink(l.url, l.label))) : null,
    ]),
    ]),
  ]);
}

export function renderProjects(content: SiteContent): HTMLElement {
  const { projects: head } = content.sections;
  const filters = el(
    'div',
    { class: 'filters', attrs: { role: 'group', 'aria-label': 'Filter projects' } },
    head.filters.map((f) => el('button', { text: f.label, attrs: { type: 'button', 'data-filter': f.id, 'aria-pressed': 'false' } })),
  );
  const tiles = el('div', { class: 'tiles' }, content.projects.map((p, i) => tile(p, i === 0)));
  return sectionShell('projects', head, [filters, tiles]);
}
