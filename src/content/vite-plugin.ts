import type { Plugin } from 'vite';
import { checkAssets } from './check-assets';
import { readContentDir } from './read-dir';
import { CONTENT_FILES, validateContent } from './validate';

/** Fails the Vite build on content errors or missing logos and photos; reports warnings without failing. */
export function contentValidationPlugin(dir = 'content', publicDir = 'public'): Plugin {
  return {
    name: 'portfolio-content-validation',
    buildStart() {
      for (const file of CONTENT_FILES) this.addWatchFile(`${dir}/${file}`);
      const { content, errors, warnings } = validateContent(readContentDir(dir));
      warnings.forEach((w) => this.warn(w));
      const all = content ? [...errors, ...checkAssets(content, publicDir)] : errors;
      if (all.length > 0) this.error(`Content is invalid:\n  ${all.join('\n  ')}`);
    },
  };
}
