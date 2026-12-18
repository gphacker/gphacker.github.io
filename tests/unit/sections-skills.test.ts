// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { bestColumns, renderSkills } from '../../src/sections/skills';

describe('renderSkills', () => {
  const content = getContent();
  const section = renderSkills(content);

  it('renders five groups in order with their skills', () => {
    expect(section.id).toBe('skills');
    expect(section.classList.contains('band')).toBe(true);
    const rows = [...section.querySelectorAll('.srow')];
    expect(rows.map((r) => r.querySelector('h3')?.textContent)).toEqual([
      'Gen AI & LLMs', 'Agentic AI', 'Languages & frameworks', 'Data & messaging', 'Cloud & DevOps',
    ]);
    expect([...rows[0]!.querySelectorAll('.ico .name')].map((n) => n.textContent)).toEqual([
      'RAG', 'LangChain', 'Ollama', 'Llama 3.2', 'Embeddings', 'ChromaDB',
    ]);
  });

  it('Python and FastAPI are separate tiles', () => {
    const names = [...section.querySelectorAll('.ico .name')].map((n) => n.textContent);
    expect(names).toContain('Python');
    expect(names).toContain('FastAPI');
    expect(names).toHaveLength(29);
  });

  it('each tile is a button described by its proof, with its logo', () => {
    for (const ico of section.querySelectorAll<HTMLButtonElement>('.ico')) {
      expect(ico.tagName).toBe('BUTTON');
      expect(ico.type).toBe('button');
      const proof = section.querySelector(`#${ico.getAttribute('aria-describedby')}`);
      expect(proof?.getAttribute('role')).toBe('tooltip');
      const skill = content.skills.find((s) => s.name === ico.querySelector('.name')?.textContent)!;
      expect(proof?.textContent).toBe(skill.proof);
      expect(ico.querySelector('img')?.getAttribute('src')).toBe(`/logos/${skill.logo}.svg`);
      expect(ico.querySelector('img')?.getAttribute('alt')).toBe('');
    }
  });
});

describe('bestColumns', () => {
  it('avoids a lone last tile', () => {
    expect(bestColumns(8, 7)).toBe(6);
    expect(bestColumns(8, 9)).toBe(8);
    expect(bestColumns(6, 5)).toBe(4);
    expect(bestColumns(3, 9)).toBe(3);
    expect(bestColumns(4, 3)).toBe(2);
    expect(bestColumns(1, 4)).toBe(1);
  });
});
