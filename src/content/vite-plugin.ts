import type { Plugin } from 'vite';
import { readContentDir } from './read-dir';
import { validateContent } from './validate';

/** Fails the Vite build on content errors; reports warnings without failing. */
export function contentValidationPlugin(dir = 'content'): Plugin {
  return {
    name: 'portfolio-content-validation',
    buildStart() {
      for (const file of ['profile.json', 'skills.json', 'projects.json', 'experience.json', 'education.json', 'agent-replay.json']) {
        this.addWatchFile(`${dir}/${file}`);
      }
      const { errors, warnings } = validateContent(readContentDir(dir));
      warnings.forEach((w) => this.warn(w));
      if (errors.length > 0) {
        this.error(`Content is invalid:\n  ${errors.join('\n  ')}`);
      }
    },
  };
}
