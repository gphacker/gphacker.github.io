import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readContentDir } from '../../src/content/read-dir';
import { validateContent } from '../../src/content/validate';
import { validFixture } from './fixtures/valid-content';

describe('validateContent', () => {
  it('accepts a minimal valid site', () => {
    const result = validateContent(validFixture());
    expect(result.errors).toEqual([]);
    expect(result.content).not.toBeNull();
  });

  it('rejects unknown area', () => {
    const raw = validFixture();
    raw['skills.json'].skills[0].area = 'bakend';
    expect(validateContent(raw).errors).toContain('skills.json → skills[0].area: "bakend" is not a defined area');
  });

  it('rejects level 9', () => {
    const raw = validFixture();
    raw['skills.json'].skills[0].level = 9;
    expect(validateContent(raw).errors.join('\n')).toContain('skills.json → skills[0].level');
  });

  it('requires proof on bubbles', () => {
    const raw = validFixture();
    delete raw['skills.json'].skills[0].proof;
    expect(validateContent(raw).errors.join('\n')).toContain('skills.json → skills[0].proof: required when bubble is true');
  });

  it('rejects bad colour', () => {
    const raw = validFixture();
    raw['skills.json'].areas[0].color = 'blue';
    expect(validateContent(raw).errors.join('\n')).toContain('skills.json → areas[0].color');
  });

  it('rejects non-https link', () => {
    const raw = validFixture();
    raw['profile.json'].links.github = 'http://github.com/gphacker';
    expect(validateContent(raw).errors.join('\n')).toContain('profile.json → links.github');
  });

  it('rejects a blueprint hot node that is not a service', () => {
    const raw = validFixture();
    raw['projects.json'].projects[0].blueprint = { data: ['pg'], services: ['api'], ui: ['web'], hot: 'payments' };
    expect(validateContent(raw).errors.join('\n')).toContain('projects.json → projects[0].blueprint.hot');
  });

  it('warns over 18 bubbles', () => {
    const raw = validFixture();
    raw['skills.json'].skills = Array.from({ length: 21 }, (_, i) => ({
      name: `Skill ${i}`, area: 'backend', level: 3, bubble: true, proof: 'p',
    }));
    const result = validateContent(raw);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toBe('skills.json → skills: 21 skills marked bubble, hero shows the top 18 by level');
  });

  it('rejects phone-number-looking text in any field', () => {
    const raw = validFixture();
    raw['profile.json'].oneLiner = 'call +91 98765 43210';
    expect(validateContent(raw).errors.join('\n')).toContain('profile.json → oneLiner: looks like a phone number');
  });
});

describe('readContentDir', () => {
  it('reports invalid JSON with file name', () => {
    const dir = mkdtempSync(join(tmpdir(), 'content-'));
    for (const f of ['profile.json', 'projects.json', 'experience.json', 'education.json', 'agent-replay.json']) {
      writeFileSync(join(dir, f), '{}');
    }
    writeFileSync(join(dir, 'skills.json'), '{');
    expect(() => readContentDir(dir)).toThrowError(/^skills\.json → \(file\): invalid JSON/);
  });
});
