// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content/load';
import type { Project } from '../../src/content/schema';
import { renderAgentic } from '../../src/sections/agentic';
import { renderBlueprint } from '../../src/sections/blueprint';

const content = getContent();
const blueprint = (content.projects.find((p) => p.kind === 'featured') as Project).blueprint as NonNullable<Project['blueprint']>;

function device(hover: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('hover: hover') ? hover : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

function sizedPointerMove(stage: HTMLElement): void {
  stage.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
  stage.dispatchEvent(new MouseEvent('pointermove', { clientX: 90, clientY: 10, bubbles: true }));
}

afterEach(() => vi.unstubAllGlobals());

describe('tilt follows the pointer only on hover-capable devices', () => {
  it('blueprint tilts with a mouse', () => {
    device(true);
    const stage = renderBlueprint(blueprint);
    sizedPointerMove(stage);
    expect((stage.querySelector('.iso-wrap') as HTMLElement).style.transform).toContain('rotateY');
  });

  it('blueprint does not tilt on touch', () => {
    device(false);
    const stage = renderBlueprint(blueprint);
    sizedPointerMove(stage);
    expect((stage.querySelector('.iso-wrap') as HTMLElement).style.transform).toBe('');
  });

  it('agent terminal does not tilt on touch', () => {
    device(false);
    const section = renderAgentic(content.agentReplay);
    sizedPointerMove(section.querySelector('.term-stage') as HTMLElement);
    expect((section.querySelector('.term') as HTMLElement).style.transform).toBe('');
  });
});
