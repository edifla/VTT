import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { findSquare } from './support/map.js';
import { setUpTable } from './support/participants.js';
import { test } from './support/table.js';

const WARRIOR = { column: 7, row: 4 };
const LEFT_BUTTONS = 68;
const OPEN_PANEL = 388;
const NAME_HEIGHT = 20;

async function findCenter(page: Page): Promise<{ x: number; y: number }> {
  const box = await page.getByRole('button', { name: /^Guerreira/ }).boundingBox();
  if (!box) throw new Error('The token is not on the screen');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('keeps the button of the token over its drawing, and its name readable at any zoom', async ({ page, table }) => {
  await setUpTable(page, table.setupAddress);
  const [x, y] = await findSquare(page, WARRIOR);
  const initial = await findCenter(page);

  await page.mouse.move(x, y);
  for (const turn of [-800, 1600]) {
    await page.mouse.wheel(0, turn);
    await expect.poll(async () => Math.abs((await findCenter(page)).x - x)).toBeLessThan(1);
    expect((await page.getByText('Guerreira', { exact: true }).boundingBox())?.height).toBeCloseTo(NAME_HEIGHT, 0);
  }

  expect([Math.round(initial.x - x), Math.round(initial.y - y)]).toEqual([0, 0]);
});

test('brings the map to a token outside the free area when the keyboard reaches it', async ({ page, table }) => {
  await setUpTable(page, table.setupAddress);
  const map = page.getByRole('application', { name: 'Vista do mapa' });
  for (let presses = 0; presses < 8; presses += 1) await map.press('ArrowRight');
  await expect.poll(async () => (await findCenter(page)).x).toBeLessThan(0);

  await page.keyboard.press('Tab');

  const middle = LEFT_BUTTONS + ((page.viewportSize()?.width ?? 0) - LEFT_BUTTONS - OPEN_PANEL) / 2;
  await expect.poll(async () => Math.abs((await findCenter(page)).x - middle)).toBeLessThan(1);
});
