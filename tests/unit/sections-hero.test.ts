// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { renderHero } from '../../src/sections/hero';

describe('renderHero', () => {
  const hero = renderHero(getContent());

  it('screen-reader sentence lists all four results', () => {
    expect(hero.querySelector('.build .sr')?.textContent).toBe(
      'I build RAG systems that cite their sources, Kafka pipelines at 10K TPS, MCP servers my agents use, and refunds that apply exactly once.',
    );
    expect(hero.querySelector('#typed')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('buttons go to projects, skills, GitHub and the résumé in that order', () => {
    const links = [...hero.querySelectorAll('.cta a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#projects', '#skills', 'https://github.com/gphacker', '/resumes/backend-genai.pdf']);
    expect(links.map((a) => a.textContent)).toEqual(['View my work ↓', 'Skills ↓', 'GitHub ↗', 'Résumé ↓']);
    expect(links[0]?.classList.contains('primary')).toBe(true);
  });

  it('the name keeps the surname in its own em', () => {
    const h1 = hero.querySelector('h1')!;
    expect(h1.textContent).toBe('Venkata Naveen Kumar Gollapalli');
    expect(h1.querySelector('em')?.textContent).toBe('Gollapalli');
  });

  it('has the title, the portrait and a decorative canvas', () => {
    expect(hero.id).toBe('top');
    expect(hero.querySelector('.role.title')?.textContent).toBe('Backend & Gen AI Engineer');
    expect(hero.querySelector('.role.title .amp')?.textContent).toBe('&');
    expect(hero.querySelector('img.avatar')?.getAttribute('src')).toBe('/images/portrait.webp');
    expect(hero.querySelector('canvas#space')?.getAttribute('aria-hidden')).toBe('true');
  });
});
