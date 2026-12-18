// Node-only: used by the Vite plugin, scripts and tests, never by browser code.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { SiteContent } from './schema';

/** Every logo and photo the content names must exist under the public folder. */
export function checkAssets(content: SiteContent, publicDir: string): string[] {
  const wanted: Array<[string, string]> = [
    ['profile.json → portrait.file', content.profile.portrait.file],
    ['profile.json → about.photo.file', content.profile.about.photo.file],
    ...content.skills.map((s, i): [string, string] => [`skills.json → skills[${i}].logo`, `logos/${s.logo}.svg`]),
  ];
  return wanted
    .filter(([, file]) => !existsSync(join(publicDir, file)))
    .map(([where, file]) => `${where}: public/${file} is missing`);
}
