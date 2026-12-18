import { expect, test } from '@playwright/test';

test('a strict Content-Security-Policy is declared', async ({ page }) => {
  await page.goto('/');
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("base-uri 'self'");
  const scriptSrc = csp?.split(';').find((d) => d.trim().startsWith('script-src')) ?? '';
  expect(scriptSrc).not.toContain('unsafe-inline');
});

test('share and search metadata is present', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Gollapalli/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.png$/);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /favicon\.svg$/);
});

test('loads nothing from third-party hosts and breaks no CSP rule', async ({ page }) => {
  const foreign: string[] = [];
  const errors: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (!['localhost', '127.0.0.1'].includes(url.hostname) && !url.protocol.startsWith('data')) foreign.push(req.url());
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/');
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(1500);
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});

test('self-hosted fonts are applied', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')),
  );
  expect(loaded).toContain('Plus Jakarta Sans');
});

test('index.html carries the new title and a noscript fallback', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Naveen Gollapalli — Backend & Gen AI Engineer');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f6f7fb');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Backend & Gen AI Engineer/);
  const noscript = await page.locator('noscript').innerHTML();
  expect(noscript).toContain('https://github.com/gphacker');
  expect(noscript).toContain('/resumes/backend-genai.pdf');
});

test('keyboard: Tab reaches the nav links, then the hero call to action', async ({ page }) => {
  await page.goto('/');
  const focused: string[] = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    focused.push((await page.evaluate(() => document.activeElement?.textContent?.trim() ?? '')) || '');
  }
  const skills = focused.indexOf('Skills');
  const cta = focused.indexOf('View my work ↓');
  expect(skills).toBeGreaterThanOrEqual(0);
  expect(cta).toBeGreaterThan(skills);
});
