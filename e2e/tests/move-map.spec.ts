import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { setUpTable } from './support/participants.js';
import { readColors } from './support/readColors.js';
import { test } from './support/table.js';

const CENTER = { x: 480, y: 360 };
const STEP = 82.4;
const ZOOM_STEP = 1.25;
const BRIGHTEST_WALL_GREEN = 35;
const INSIDE_THE_WALL = [-3, 0, 3];

async function pressTabUntil(page: Page, name: string): Promise<void> {
  await expect(async () => {
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveAccessibleName(name, { timeout: 100 });
  }).toPass({ intervals: [0], timeout: 5000 });
}

async function expectWallAt(page: Page, x: number): Promise<void> {
  const points = INSIDE_THE_WALL.map((offset) => ({ x: Math.round(x + offset), y: CENTER.y }));
  await expect.poll(async () => Math.max(...(await readColors(page, points)))).toBeLessThan(BRIGHTEST_WALL_GREEN);
}

test('reaches the map with the keyboard, moves it to an area without tokens and zooms in there', async ({ page, table }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await setUpTable(page, table.setupAddress);
  await expectWallAt(page, CENTER.x);

  await pressTabUntil(page, 'Vista do mapa');
  await page.keyboard.press('ArrowRight');
  await expectWallAt(page, CENTER.x - STEP);
  await page.keyboard.press('ArrowRight');
  await expectWallAt(page, CENTER.x - STEP * 2);
  await pressTabUntil(page, 'Aproximar');
  await page.keyboard.press('Enter');

  await expectWallAt(page, CENTER.x - STEP * 2 * ZOOM_STEP);
});

test('moves, zooms and shows the whole map again with the buttons', async ({ page, table }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await setUpTable(page, table.setupAddress);
  await expectWallAt(page, CENTER.x);
  await page.mouse.move(CENTER.x - STEP, CENTER.y);
  await page.mouse.down();
  await page.mouse.move(CENTER.x, CENTER.y, { steps: 3 });
  await page.mouse.up();
  await expectWallAt(page, CENTER.x + STEP);

  await page.getByRole('button', { name: 'Afastar' }).click();
  await expectWallAt(page, CENTER.x + STEP / ZOOM_STEP);
  await page.getByRole('button', { name: 'Ver o mapa inteiro' }).click();

  await expectWallAt(page, CENTER.x);
});
