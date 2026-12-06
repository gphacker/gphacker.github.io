/**
 * Converts Space Grotesk Bold (A–Z) into the typeface JSON that Three.js FontLoader reads,
 * so the glass name uses the site's own display font. Run once: npx tsx scripts/make-typeface.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

const SOURCE = 'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff';
const TARGET = 'src/hero/fonts/space-grotesk-bold.typeface.json';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const round = (n: number): number => Math.round(n);

function outline(glyph: opentype.Glyph): string {
  return glyph.path.commands
    .map((c) => {
      switch (c.type) {
        case 'M': return `m ${round(c.x)} ${round(c.y)}`;
        case 'L': return `l ${round(c.x)} ${round(c.y)}`;
        case 'Q': return `q ${round(c.x)} ${round(c.y)} ${round(c.x1)} ${round(c.y1)}`;
        case 'C': return `b ${round(c.x)} ${round(c.y)} ${round(c.x1)} ${round(c.y1)} ${round(c.x2)} ${round(c.y2)}`;
        default: return '';
      }
    })
    .filter(Boolean)
    .join(' ');
}

const buffer = readFileSync(SOURCE);
const font = opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
const glyphs = Object.fromEntries(
  [...CHARS].map((ch) => {
    const g = font.charToGlyph(ch);
    const box = g.getBoundingBox();
    return [ch, { ha: round(g.advanceWidth ?? 0), x_min: round(box.x1), x_max: round(box.x2), o: outline(g) }];
  }),
);
const head = font.tables.head as unknown as { xMin: number; yMin: number; xMax: number; yMax: number };
const post = font.tables.post as unknown as { underlinePosition: number; underlineThickness: number };
writeFileSync(
  TARGET,
  JSON.stringify({
    glyphs,
    familyName: 'Space Grotesk',
    ascender: font.ascender,
    descender: font.descender,
    underlinePosition: post.underlinePosition,
    underlineThickness: post.underlineThickness,
    boundingBox: { xMin: head.xMin, yMin: head.yMin, xMax: head.xMax, yMax: head.yMax },
    resolution: font.unitsPerEm,
    original_font_information: { format: 0, fontFamily: 'Space Grotesk', license: 'SIL Open Font License 1.1' },
  }),
);
process.stdout.write(`wrote ${TARGET} (${CHARS.length} glyphs)\n`);
