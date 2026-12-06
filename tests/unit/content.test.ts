import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { readContentDir } from '../../src/content/read-dir';
import { validateContent } from '../../src/content/validate';

describe('real content', () => {
  it('validates with no errors and no warnings', () => {
    const { content, errors, warnings } = validateContent(readContentDir('content'));
    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
    expect(content?.projects.find((p) => p.kind === 'featured')?.id).toBe('parikshahub');
    expect(content?.projects.filter((p) => p.kind === 'college')).toHaveLength(2);
    expect(content?.agentReplay.label).toBe('Illustrative replay');
  });

  it('is what the browser bundle loads', () => {
    const content = getContent();
    expect(content.profile.surname).toBe('Gollapalli');
    expect(content.profile.resumes.map((r) => r.file)).toEqual(['resumes/agentic-backend.pdf']);
    expect(content.skills.filter((s) => s.bubble)).toHaveLength(13);
  });
});
