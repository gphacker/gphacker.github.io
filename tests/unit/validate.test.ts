import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readContentDir } from '../../src/content/read-dir';
import { CONTENT_FILES, validateContent } from '../../src/content/validate';
import { validFixture } from './fixtures/valid-content';

const errorsOf = (raw: ReturnType<typeof validFixture>): string => validateContent(raw).errors.join('\n');

describe('validateContent', () => {
  it('accepts a minimal valid site', () => {
    const result = validateContent(validFixture());
    expect(result.errors).toEqual([]);
    expect(result.content).not.toBeNull();
  });

  it('rejects non-https link', () => {
    const raw = validFixture();
    raw['profile.json'].links.github = 'http://github.com/gphacker';
    expect(errorsOf(raw)).toContain('profile.json → links.github');
  });

  it('rejects phone-number-looking text in any field', () => {
    const raw = validFixture();
    raw['profile.json'].builds[0] = 'call +91 98765 43210';
    expect(errorsOf(raw)).toContain('profile.json → builds[0]: looks like a phone number');
  });

  it('rejects a skill whose group is not defined', () => {
    const raw = validFixture();
    raw['skills.json'].skills[0].group = 'genaii';
    expect(validateContent(raw).errors).toContain('skills.json → skills[0].group: "genaii" is not a defined group');
  });

  it('rejects a skill without proof', () => {
    const raw = validFixture();
    delete raw['skills.json'].skills[0].proof;
    expect(errorsOf(raw)).toContain('skills.json → skills[0].proof');
  });

  it('rejects an unknown project category', () => {
    const raw = validFixture();
    raw['projects.json'].projects[0].categories = ['frontend'];
    expect(errorsOf(raw)).toContain('projects.json → projects[0].categories[0]');
  });

  it('rejects a filter id that is not featured, all or a category', () => {
    const raw = validFixture();
    raw['sections.json'].projects.filters[0].id = 'web';
    expect(errorsOf(raw)).toContain('sections.json → projects.filters[0].id');
  });

  it('rejects a phone number in a journey detail', () => {
    const raw = validFixture();
    raw['journey.json'].entries[0].detail = 'reach me on 98765 43210';
    expect(errorsOf(raw)).toContain('journey.json → entries[0].detail: looks like a phone number');
  });

  it('rejects duplicate group ids', () => {
    const raw = validFixture();
    raw['skills.json'].groups.push({ id: 'genai', label: 'Again', blurb: 'b' });
    expect(validateContent(raw).errors).toContain('skills.json → groups[1].id: "genai" is used twice');
  });
});

describe('readContentDir', () => {
  it('reads the six content files and reports invalid JSON with its file name', () => {
    expect(CONTENT_FILES).toEqual(['profile.json', 'skills.json', 'projects.json', 'journey.json', 'certifications.json', 'sections.json']);
    const dir = mkdtempSync(join(tmpdir(), 'content-'));
    for (const f of CONTENT_FILES) writeFileSync(join(dir, f), '{}');
    writeFileSync(join(dir, 'skills.json'), '{');
    expect(() => readContentDir(dir)).toThrowError(/^skills\.json → \(file\): invalid JSON/);
  });
});
