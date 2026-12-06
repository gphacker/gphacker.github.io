import { expect, test, type Page } from '@playwright/test';

interface HeroDebug {
  tier: string;
  bubbleScreenPositions(): { name: string; x: number; y: number }[];
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

test('hero shows the name and one-liner', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#top h1')).toContainText('Venkata Naveen Kumar Gollapalli');
  await expect(page.locator('#top .hero-ui p')).toContainText('stay correct when things go wrong');
});

test('every bubble skill and its proof is available as text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#top .hero-skills li', { hasText: /^Kafka:/ })).toContainText('Event pipeline sustaining 10K TPS');
});

// Headless Chromium renders WebGL in software, so this forces the Light tier (no glass
// transmission on bubbles); hover and raycasting are the same code in every tier.
test('hovering the Kafka bubble shows its proof', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?debug&tier=light');
  await page.waitForFunction(() => (window as unknown as { __heroDebug?: HeroDebug }).__heroDebug?.tier === 'light', null, { timeout: 60_000 });
  const kafka = await page.evaluate(() =>
    (window as unknown as { __heroDebug: HeroDebug }).__heroDebug.bubbleScreenPositions().find((b) => b.name === 'Kafka'),
  );
  expect(kafka).toBeDefined();
  await page.mouse.move((kafka?.x ?? 0) - 5, kafka?.y ?? 0);
  await page.mouse.move(kafka?.x ?? 0, kafka?.y ?? 0);
  await expect(page.locator('#top .tip')).toContainText('Event pipeline sustaining 10K TPS');
  await expect(page.locator('#top .tip')).toBeVisible();
  expect(errors).toEqual([]);
});

test('reduced motion: name visible and no console errors', async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#top h1')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test.describe('without WebGL', () => {

  test('the fallback chips are visible and reveal proofs', async ({ page }) => {
    const errors = collectErrors(page);
    // Make every WebGL context request fail, as on a device without WebGL.
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (type.startsWith('webgl') || type === 'experimental-webgl') return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
    await page.goto('/');
    const chip = page.locator('#top .hero-fallback button', { hasText: /^Kafka$/ });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(chip).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#top .hero-fallback')).toContainText('Event pipeline sustaining 10K TPS');
    await expect(page.locator('#top canvas')).toHaveCount(0);
    const short = page.locator('#top .hero-fallback button', { hasText: /^Angular$/ });
    await short.click();
    await expect(short).toHaveAttribute('aria-expanded', 'true');
    expect(errors).toEqual([]);
  });
});

test('a lost WebGL context switches to the fallback and stops all rendering', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    const w = window as unknown as { __rafCalls: number };
    w.__rafCalls = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      w.__rafCalls += 1;
      return raf(cb);
    };
  });
  await page.goto('/?debug&tier=light');
  await page.waitForFunction(() => (window as unknown as { __heroDebug?: HeroDebug }).__heroDebug?.tier === 'light', null, { timeout: 60_000 });
  await page.evaluate(() => {
    const canvas = document.querySelector('#top canvas') as HTMLCanvasElement;
    (canvas.getContext('webgl2') ?? canvas.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(page.locator('#top .hero-fallback')).toBeVisible();
  await expect(page.locator('#top canvas')).toHaveCount(0);
  await page.mouse.wheel(0, 3000);
  await page.waitForTimeout(500);
  await page.mouse.wheel(0, -3000);
  await page.waitForTimeout(500);
  const before = await page.evaluate(() => (window as unknown as { __rafCalls: number }).__rafCalls);
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => (window as unknown as { __rafCalls: number }).__rafCalls);
  expect(after - before).toBeLessThan(5);
});
