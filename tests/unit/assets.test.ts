import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkAssets } from '../../src/content/check-assets';
import { getContent } from '../../src/content/load';
import { validateContent } from '../../src/content/validate';
import { validFixture } from './fixtures/valid-content';

describe('checkAssets', () => {
  it('real content has every logo and image file', () => {
    expect(checkAssets(getContent(), 'public')).toEqual([]);
  });

  it('reports a missing logo', () => {
    const dir = mkdtempSync(join(tmpdir(), 'public-'));
    mkdirSync(join(dir, 'images'));
    writeFileSync(join(dir, 'images', 'portrait.webp'), '');
    writeFileSync(join(dir, 'images', 'about.webp'), '');
    const content = validateContent(validFixture()).content!;
    expect(checkAssets(content, dir)).toEqual(['skills.json → skills[0].logo: public/logos/rag.svg is missing']);
  });
});
