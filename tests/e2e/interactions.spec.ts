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
