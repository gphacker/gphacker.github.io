import type { Project, Story } from '../content/schema';
import { el, externalLink, kicker } from '../ui/dom';

function definition(term: string, detail: string): Node[] {
  return [el('dt', { text: term }), el('dd', { text: detail })];
}

function renderStory(story: Story): HTMLElement {
  return el('article', { class: 'glass story tilt' }, [
    el('div', { class: 'num', text: story.tag.toUpperCase() }),
    el('h3', { text: story.title }),
    el('dl', {}, [
      ...definition('Problem', story.problem),
      ...definition('Decision', story.decision),
      ...definition('Result', story.result),
    ]),
  ]);
}

function renderThinking(thinking: NonNullable<Project['thinking']>): HTMLElement {
  return el('article', { class: 'glass story think tilt' }, [
    el('div', { class: 'num', text: 'HOW I THINK · WHERE THE BRIEF CONTRADICTED ITSELF' }),
    el('blockquote', { text: thinking.quote }),
    el('dl', {}, definition('Decision', thinking.decision)),
  ]);
}

function renderIntro(project: Project): HTMLElement {
  return el('div', {}, [
    kicker('01', 'Featured project · built end to end by me'),
    el('h2', { class: 'h2' }, [document.createTextNode(`${project.title}: `), el('em', { text: project.tagline })]),
    el('p', { class: 'lead', text: project.summary }),
    project.stats.length > 0 &&
      el(
        'div',
        { class: 'stat-row' },
        project.stats.map((s) => el('div', {}, [el('b', { text: s.value }), document.createTextNode(s.label)])),
      ),
  ]);
}

/** Section 01: the featured project. `visual` fills the blueprint slot (or nothing). */
export function renderCaseStudy(project: Project, visual: HTMLElement | null): HTMLElement {
  const cards = [...project.stories.map(renderStory), project.thinking ? renderThinking(project.thinking) : null];
  const hasCards = cards.some(Boolean);
  return el('section', { class: 'block', attrs: { id: 'work', 'aria-label': `Featured project: ${project.title}` } }, [
    el('div', { class: 'case-top' }, [renderIntro(project), visual]),
    hasCards && el('div', { class: 'stories' }, cards),
    project.links.length > 0 &&
      el(
        'div',
        { class: 'proof' },
        project.links.map((link) => externalLink(link.url, `${link.label} ↗`, 'glass')),
      ),
  ]);
}
