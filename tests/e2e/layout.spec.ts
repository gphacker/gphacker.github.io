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

for (const width of [320, 1440]) {
  test(`the name fits its line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const fits = await page.locator('h1').evaluate((h) => h.scrollWidth <= h.clientWidth);
    expect(fits).toBe(true);
  });
}

const buttonTops = async (page: import('@playwright/test').Page): Promise<number[]> =>
  page.locator('.hero .cta a').evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().top)));

test('hero buttons sit on one row at 1440px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const tops = await buttonTops(page);
  expect(tops).toHaveLength(4);
  expect(new Set(tops).size).toBe(1);
});

test('hero buttons form two rows of two at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const [a, b, c, d] = await buttonTops(page);
  expect(a).toBe(b);
  expect(c).toBe(d);
  expect(c).toBeGreaterThan(a!);
});

test.describe('with reduced motion', () => {
  test('reduced motion keeps the typing line static', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const { builds } = (await import('../../content/profile.json', { with: { type: 'json' } })).default as { builds: string[] };
    await page.waitForTimeout(3000);
    await expect(page.locator('#typed')).toHaveText(builds[0]!);
  });
});

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true });
  test('the hero hint is hidden on touch', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hint')).toBeHidden();
  });
});

test('the résumé link serves a PDF', async ({ page }) => {
  const res = await page.request.get('/resumes/backend-genai.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('application/pdf');
});

for (const [width, perRow] of [[1440, 3], [768, 2], [375, 1]] as const) {
  test(`certification cards show ${perRow} per row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const tops = await page.locator('.cert').evaluateAll((cs) => cs.map((c) => Math.round(c.getBoundingClientRect().top)));
    expect(tops).toHaveLength(6);
    expect(tops.filter((t) => t === tops[0]).length).toBe(perRow);
  });
}

test('one-word skill labels stay on one line at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const broken = await page.locator('.ico .name').evaluateAll((names) =>
    names
      .filter((n) => !(n.textContent ?? '').includes(' '))
      .filter((n) => {
        const range = document.createRange();
        range.selectNodeContents(n);
        return range.getClientRects().length > 1;
      })
      .map((n) => n.textContent),
  );
  expect(broken).toEqual([]);
});

test('a focused skill tile keeps its short name; the proof is only its description', async ({ page }) => {
  await page.goto('/');
  await page.locator('.ico').first().focus();
  await expect(page.locator('.ico.open')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'RAG', exact: true })).toBeVisible();
});

test('project tiles sit two per row on a tablet', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  const tops = await page.locator('article.tile').evaluateAll((ts) => ts.map((t) => Math.round(t.getBoundingClientRect().top)));
  expect(tops[1]).toBe(tops[2]);
  expect(tops[3]).toBeGreaterThan(tops[1]!);
  expect(tops[0]).toBeLessThan(tops[1]!);
});
