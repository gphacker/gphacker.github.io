import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTENT_FILES, type ContentFile } from './validate';

// Node-only: used by the Vite plugin, scripts and tests, never by browser code.
/** Reads the six content files from disk. Throws `<file> → (file): ...` on a missing or malformed file. */
export function readContentDir(dir: string): Record<ContentFile, unknown> {
  const entries = CONTENT_FILES.map((file) => {
    let text: string;
    try {
      text = readFileSync(join(dir, file), 'utf8');
    } catch (error: unknown) {
      throw new Error(`${file} → (file): cannot read: ${error instanceof Error ? error.message : String(error)}`);
    }
    try {
      return [file, JSON.parse(text) as unknown] as const;
    } catch (error: unknown) {
      throw new Error(`${file} → (file): invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    }
  });
  return Object.fromEntries(entries) as Record<ContentFile, unknown>;
}
