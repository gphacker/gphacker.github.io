// Node-only: used by scripts/check-resumes.ts and tests, never by browser code.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { findPhone, maskPhone } from './phone';
import type { Profile } from './schema';

async function pdfText(bytes: Uint8Array): Promise<string> {
  const doc = await getDocument({ data: bytes, useSystemFonts: true, isEvalSupported: false }).promise;
  try {
    const pages = await Promise.all(
      Array.from({ length: doc.numPages }, async (_, i) => {
        const page = await doc.getPage(i + 1);
        const content = await page.getTextContent();
        return content.items.map((item) => ('str' in item ? item.str : '')).join(' ');
      }),
    );
    return pages.join('\n');
  } finally {
    await doc.destroy();
  }
}

async function checkOne(file: string, index: number, publicDir: string, showsPhone: boolean): Promise<string | null> {
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await readFile(join(publicDir, file)));
  } catch {
    return `profile.json → resumes[${index}].file: "${file}" not found in public/`;
  }
  let text: string;
  try {
    text = await pdfText(bytes);
  } catch (error: unknown) {
    return `public/${file}: cannot read PDF text: ${error instanceof Error ? error.message : String(error)}`;
  }
  if (showsPhone) return null;
  const phone = findPhone(text);
  return phone ? `public/${file}: contains a phone number (${maskPhone(phone)})` : null;
}

/** Every listed résumé must exist and, unless marked showsPhone, must not contain a phone number. Returns errors. */
export async function checkResumes(profile: Profile, publicDir: string): Promise<string[]> {
  const results = await Promise.all(profile.resumes.map((r, i) => checkOne(r.file, i, publicDir, r.showsPhone === true)));
  return results.filter((e): e is string => e !== null);
}
