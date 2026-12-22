import { expect, test } from '@playwright/test';
import { readColors } from './support/readColors.js';

const LIGHTING_PAGE = 'http://localhost:3101';
const FULL_LIGHT = 120;

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(LIGHTING_PAGE);
  await page.waitForFunction(() => 'showScene' in window);
});

test('shows bright light, dim light, darkness and the shadow of a wall', async ({ page }) => {
  await page.evaluate('window.showScene()');

  const [bright, dim, dark, shadow] = await readColors(page, [
    { x: 1050, y: 350 },
    { x: 800, y: 300 },
    { x: 100, y: 100 },
    { x: 1000, y: 560 },
  ]);

  expect(bright).toBeGreaterThan(FULL_LIGHT);
  expect(dim).toBeGreaterThan(FULL_LIGHT / 3);
  expect(dim).toBeLessThan(FULL_LIGHT * (2 / 3));
  expect(dark).toBe(0);
  expect(shadow).toBe(0);
});

test('hides a lit area that is out of sight', async ({ page }) => {
  await page.evaluate('window.showScene()');

  const [hidden] = await readColors(page, [{ x: 1120, y: 580 }]);

  expect(hidden).toBe(0);
});

test('keeps the bright light of a torch under the dim light of another', async ({ page }) => {
  await page.evaluate('window.showScene()');

  const [overlap] = await readColors(page, [{ x: 1220, y: 220 }]);

  expect(overlap).toBeGreaterThan(FULL_LIGHT);
});

test('measures the frames of both benchmark phases', async ({ page }) => {
  const frames = await page.evaluate<number[]>(`
    window.runBenchmark(1).then(({ fixedCamera, movingCamera }) => [fixedCamera.frames, movingCamera.frames])
  `);

  expect(frames).toEqual([expect.any(Number), expect.any(Number)]);
  expect(Math.min(...frames)).toBeGreaterThan(0);
});
