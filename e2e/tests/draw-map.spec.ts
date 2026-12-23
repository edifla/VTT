import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { findSquare, startDrag } from './support/map.js';
import { setUpTable } from './support/participants.js';
import { readColors } from './support/readColors.js';
import { test } from './support/table.js';

const START = { column: 7, row: 4 };
const DESTINATION = { column: 5, row: 6 };
const WARRIOR_BACKGROUND = { column: 6.7, row: 4 };
const FLOOR_GREEN = 118;
const WARRIOR_GREEN = 86;
const MARKED_FLOOR_GREEN = 156;
const TOLERANCE = 3;

async function readWarriorAndDestination(page: Page): Promise<number[]> {
  const squares = await Promise.all([WARRIOR_BACKGROUND, DESTINATION].map((square) => findSquare(page, square)));
  return readColors(page, squares.map(([x, y]) => ({ x, y })));
}

async function expectColors(page: Page, warrior: number, destination: number): Promise<void> {
  await expect(async () => {
    const colors = await readWarriorAndDestination(page);
    const differences = [warrior, destination].map((color, index) => Math.abs(color - (colors[index] ?? -1)));
    expect(Math.max(...differences), `colors on the screen: ${colors.join(', ')}`).toBeLessThanOrEqual(TOLERANCE);
  }).toPass({ timeout: 5000 });
}

test('draws the map image and the token in its square', async ({ page, table }) => {
  await setUpTable(page, table.setupAddress);

  await expectColors(page, WARRIOR_GREEN, FLOOR_GREEN);
});

test('draws the mark at the destination while the dragged token stays in its square', async ({ page, table }) => {
  await setUpTable(page, table.setupAddress);
  await expectColors(page, WARRIOR_GREEN, FLOOR_GREEN);

  await startDrag(page, START, DESTINATION);

  await expectColors(page, WARRIOR_GREEN, MARKED_FLOOR_GREEN);
});
