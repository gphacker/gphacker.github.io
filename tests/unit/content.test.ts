import { describe, expect, it } from 'vitest';
import { getContent } from '../../src/content/load';
import { readContentDir } from '../../src/content/read-dir';
import { validateContent } from '../../src/content/validate';

describe('real content', () => {
  it('validates with no errors and no warnings', () => {
    const { errors, warnings } = validateContent(readContentDir('content'));
    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
  });

  it('is what the browser bundle loads', () => {
    const content = getContent();
    expect(content.profile.surname).toBe('Gollapalli');
    expect(content.profile.title).toBe('Backend & Gen AI Engineer');
    expect(content.profile.builds).toEqual([
      'RAG systems that cite their sources.',
      'Kafka pipelines at 10K TPS.',
      'MCP servers my agents use.',
      'refunds that apply exactly once.',
    ]);
    expect(content.profile.resumes.map((r) => r.file)).toEqual(['resumes/backend-genai.pdf']);
  });

  it('lists every project, local-doc-rag first', () => {
    const { projects } = getContent();
    expect(projects.map((p) => p.id)).toEqual(['local-doc-rag', 'parikshahub', 'inappropriate-language', 'crop-yield']);
    expect(projects.filter((p) => p.featured).map((p) => p.id)).toEqual(['local-doc-rag', 'parikshahub']);
  });

  it('has 29 skills in the five spec groups', () => {
    const { groups, skills } = getContent();
    expect(groups.map((g) => g.label)).toEqual(['Gen AI & LLMs', 'Agentic AI', 'Languages & frameworks', 'Data & messaging', 'Cloud & DevOps']);
    expect(skills).toHaveLength(29);
  });

  it('has the five journey entries and all six certifications', () => {
    const { journey, certifications } = getContent();
    expect(journey.map((j) => j.badge)).toEqual(['AI', 'QT', 'RE', 'JB', 'AK']);
    expect(certifications.map((c) => c.name)).toEqual([
      'AWS Academy Graduate',
      'DSA using Python, Silver Medal',
      'Java Full Stack',
      '4-star Problem Solving & Python',
      'Database Management Systems',
      'Data Science for Engineers',
    ]);
  });
});
