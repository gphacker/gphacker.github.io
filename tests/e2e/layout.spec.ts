import { expect, test } from '@playwright/test';

test('anchored heading is not hidden under the nav', async ({ page }) => {
  await page.goto('/#projects');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  const navBottom = await page.locator('#nav').evaluate((n) => n.getBoundingClientRect().bottom);
  const headingTop = await page.locator('#projects-h').evaluate((h) => h.getBoundingClientRect().top);
  expect(headingTop).toBeGreaterThanOrEqual(navBottom);
});

type Box = { x: number; y: number; width: number; height: number };
const overlaps = (a: Box, b: Box): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const width of [320, 375]) {
  test(`skill labels never overlap at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const rows = await page.locator('.icons').evaluateAll((grids) =>
      grids.map((g) => [...g.querySelectorAll('.name')].map((n) => n.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number })),
    );
    for (const boxes of rows) {
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) expect(overlaps(boxes[i]!, boxes[j]!)).toBe(false);
      for (const b of boxes) expect(b.x + b.width).toBeLessThanOrEqual(width);
    }
  });
}

for (const width of [1024, 1440, 1920]) {
  test(`no row ends with a single orphan tile at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.waitForTimeout(300);
    const lastRows = await page.locator('.icons').evaluateAll((grids) =>
      grids.map((g) => {
        const tops = [...g.children].map((c) => Math.round(c.getBoundingClientRect().top));
        const last = Math.max(...tops);
        return { total: tops.length, onLast: tops.filter((t) => t === last).length };
      }),
    );
    for (const row of lastRows) if (row.total > 1) expect(row.onLast).toBeGreaterThanOrEqual(2);
  });
}

test('skill circles line up even when a label wraps', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const tops = await page.locator('.srow').nth(1).locator('.ico .c').evaluateAll((cs) => cs.map((c) => Math.round(c.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});

test('a hovered proof near the right edge stays on screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const tile = page.locator('.ico').last();
  await tile.scrollIntoViewIfNeeded();
  await tile.hover();
  await page.waitForTimeout(250);
  const box = (await tile.locator('.proof').boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(375);
});
