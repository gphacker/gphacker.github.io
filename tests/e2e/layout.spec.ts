import { expect, test } from '@playwright/test';

test('anchored heading is not hidden under the nav', async ({ page }) => {
  await page.goto('/#projects');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  const navBottom = await page.locator('#nav').evaluate((n) => n.getBoundingClientRect().bottom);
  const headingTop = await page.locator('#projects-h').evaluate((h) => h.getBoundingClientRect().top);
  expect(headingTop).toBeGreaterThanOrEqual(navBottom);
});
