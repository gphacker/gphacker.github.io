import certifications from '../../content/certifications.json';
import journey from '../../content/journey.json';
import profile from '../../content/profile.json';
import projects from '../../content/projects.json';
import sections from '../../content/sections.json';
import skills from '../../content/skills.json';
import type { SiteContent } from './schema';
import { validateContent } from './validate';

let cached: SiteContent | null = null;

/**
 * The site's content, bundled at build time and validated once.
 * The build already fails on invalid content; this guard catches a stale dev server.
 */
export function getContent(): SiteContent {
  if (cached) return cached;
  const { content, errors } = validateContent({
    'profile.json': profile,
    'skills.json': skills,
    'projects.json': projects,
    'journey.json': journey,
    'certifications.json': certifications,
    'sections.json': sections,
  });
  if (!content) throw new Error(`Content is invalid:\n${errors.join('\n')}`);
  cached = content;
  return content;
}
