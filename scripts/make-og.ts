/**
 * Regenerates public/og.png: a 1200×630 screenshot of the built hero.
 * Start `npm run build && npx vite preview` first, then run `npx tsx scripts/make-og.ts [url]`.
 */
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const WIDTH = 1200;
const HEIGHT = 630;
const DEFAULT_URL = 'http://localhost:4173/';
const OUT = fileURLToPath(new URL('../public/og.png', import.meta.url));

async function main(url: string): Promise<void> {
  const browser = await chromium.launch();
  try {
    // Reduced motion keeps the typing line on its first, complete phrase.
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, reducedMotion: 'reduce' });
    const res = await page.goto(url, { waitUntil: 'networkidle' });
    if (!res?.ok()) throw new Error(`${url} answered ${res?.status() ?? 'nothing'}; is vite preview running?`);
    await page.evaluate(() => document.fonts.ready);
    // The pointer hint would be cut by the bottom edge; a link preview has no pointer anyway.
    await page.locator('.hint').evaluate((hint) => hint.style.setProperty('display', 'none'));
    await page.screenshot({ path: OUT, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } });
    console.info(`wrote ${OUT}`);
  } finally {
    await browser.close();
  }
}

main(process.argv[2] ?? DEFAULT_URL).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
