import { expect, test } from '@playwright/test';

test('a canvas is drawn in the hero', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3000);
  const painted = await page.locator('#space').evaluate((c: HTMLCanvasElement) => {
    if (!c.width || !c.height) return false;
    const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    for (let i = 3; i < data.length; i += 4) if (data[i]! > 0) return true;
    return false;
  });
  expect(painted).toBe(true);
});

test('resizing keeps the page error-free', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.mouse.move(1200, 300);
  for (const [w, h] of [[390, 844], [1024, 768], [1280, 800]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(400);
    await page.mouse.move(w - 20, 200);
  }
  await page.waitForTimeout(400);
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test('tap tooltip stays on screen and closes outside', async ({ page }) => {
    await page.goto('/');
    const tile = page.locator('.srow').filter({ hasText: 'Cloud & DevOps' }).locator('.ico').last();
    await tile.scrollIntoViewIfNeeded();
    await tile.tap();
    await expect(tile).toHaveClass(/open/);
    const box = (await tile.locator('.proof').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    await page.locator('#skills-h').tap();
    await expect(page.locator('.ico.open')).toHaveCount(0);
  });
});

test('keyboard focus shows the proof', async ({ page }) => {
  await page.goto('/');
  await page.locator('.ico').first().focus();
  await expect(page.locator('.ico').first().locator('.proof')).toBeVisible();
});

test('filters show the right tiles', async ({ page }) => {
  await page.goto('/');
  const visible = page.locator('article.tile:visible');
  await expect(visible).toHaveCount(2);
  await page.getByRole('button', { name: 'ML', exact: true }).click();
  await expect(visible).toHaveCount(2);
  await expect(page.locator('article.tile[data-id="crop-yield"]')).toBeVisible();
  await page.getByRole('button', { name: 'Gen AI' }).click();
  await expect(visible).toHaveCount(1);
  await page.getByRole('button', { name: 'All' }).click();
  await expect(visible).toHaveCount(4);
});
