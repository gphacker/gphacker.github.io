import agentReplay from '../../content/agent-replay.json';
import education from '../../content/education.json';
import experience from '../../content/experience.json';
import profile from '../../content/profile.json';
import projects from '../../content/projects.json';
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
    'experience.json': experience,
    'education.json': education,
    'agent-replay.json': agentReplay,
  });
  if (!content) throw new Error(`Content is invalid:\n${errors.join('\n')}`);
  cached = content;
  return content;
}
