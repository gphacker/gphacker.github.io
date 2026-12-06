// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import type { Area, Education, Skill } from '../../src/content/schema';
import { renderEducation } from '../../src/sections/education';
import { renderSkillsList } from '../../src/sections/skills-list';

const content = getContent();

function groupNamed(node: HTMLElement, label: string): Element | undefined {
  return [...node.querySelectorAll('.skill-groups > .glass')].find((g) => g.querySelector('h3')?.textContent === label);
}

describe('renderSkillsList', () => {
  it('shows a newly added skill under its area', () => {
    const skills: Skill[] = [...content.skills, { name: 'Go', area: 'backend', level: 3, bubble: false }];
    const node = renderSkillsList(content.areas, skills);
    expect(node.id).toBe('skills');
    const names = [...(groupNamed(node, 'Backend')?.querySelectorAll('li') ?? [])].map((li) => li.textContent);
    expect(names).toContain('Go');
  });

  it('renders no group for an area with zero skills', () => {
    const areas: Area[] = [...content.areas, { id: 'mobile', label: 'Mobile', color: '#ffffff' }];
    const node = renderSkillsList(areas, content.skills);
    expect(groupNamed(node, 'Mobile')).toBeUndefined();
    expect(node.querySelectorAll('.skill-groups > .glass')).toHaveLength(5);
  });

  it('keeps areas in their content order', () => {
    const labels = [...renderSkillsList(content.areas, content.skills).querySelectorAll('.skill-groups h3')].map((h) => h.textContent);
    expect(labels).toEqual(content.areas.map((a) => a.label));
  });
});

describe('renderEducation', () => {
  const base: Education = content.education;

  it('renders certifications without verifyUrl as plain badges', () => {
    const node = renderEducation(base);
    expect(node.id).toBe('education');
    expect(node.querySelectorAll('.badges a')).toHaveLength(0);
    expect(node.querySelectorAll('.badges .b')).toHaveLength(base.certifications.length);
  });

  it('links a certification that has a verifyUrl, safely', () => {
    const withUrl: Education = {
      ...base,
      certifications: [{ name: 'AWS', issuer: 'Amazon', verifyUrl: 'https://example.com/verify' }],
    };
    const link = renderEducation(withUrl).querySelector('.badges a');
    expect(link?.getAttribute('href')).toBe('https://example.com/verify');
    expect(link?.getAttribute('rel')).toContain('noopener');
  });
});
