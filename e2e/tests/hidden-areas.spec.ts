import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { findSquare } from './support/map.js';
import { enterAsAna, openTable, registerAna, setUpTable } from './support/participants.js';
import { readBrightest } from './support/readBrightest.js';
import type { Area } from './support/readBrightest.js';
import { readColors } from './support/readColors.js';
import { readShades, SEEN_BY_ANA } from './support/shades.js';
import { test } from './support/table.js';

type Square = { column: number; row: number };

const SCREENS = [{ width: 1024, height: 640 }, { width: 1440, height: 900 }];
const TABLE_GREEN = 0x24;
const BUTTONS_WIDTH = 68;
const EDGE = 4;
const BELOW_NOTICE = 64;

async function findArea(page: Page, from: Square, to: Square): Promise<Area> {
  const [left, top] = await findSquare(page, { column: from.column - 0.5, row: from.row - 0.5 });
  const [right, bottom] = await findSquare(page, { column: to.column - 0.5, row: to.row - 0.5 });
  const x = Math.floor(left) - EDGE;
  const y = Math.floor(top) - EDGE;
  return { x, y, width: Math.ceil(right) + EDGE - x, height: Math.ceil(bottom) + EDGE - y };
}

function findUnseenAreas(page: Page): Promise<Area[]> {
  return Promise.all([
    findArea(page, { column: 0, row: 0 }, { column: 2, row: 15 }),
    findArea(page, { column: 0, row: 10 }, { column: 20, row: 15 }),
    findArea(page, { column: 10, row: 5 }, { column: 20, row: 15 }),
  ]);
}

SCREENS.forEach((screen) => {
  test(`draws no wall or map edge that the player does not see at ${screen.width} x ${screen.height}`, async ({ page: gm, table, browser }) => {
    const ana = await openTable(gm, browser, table);
    await ana.setViewportSize(screen);
    await expect.poll(() => readShades(ana)).toEqual(SEEN_BY_ANA);

    const unseen = await readBrightest(ana, await findUnseenAreas(ana));

    expect(unseen).toEqual([0, 0, 0]);
  });
});

test('shows nothing of the map to a player without a token, at any zoom', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const ana = await enterAsAna(browser, table.address);
  await ana.getByRole('button', { name: 'Recolher o painel' }).click();
  const area = { x: BUTTONS_WIDTH, y: BELOW_NOTICE, width: 900, height: 720 - BELOW_NOTICE };
  const brightness = [await readBrightest(ana, [area])];

  for (const button of ['Afastar', 'Afastar', 'Ver o mapa inteiro', 'Aproximar', 'Aproximar']) {
    await ana.getByRole('button', { name: button }).click();
    brightness.push(await readBrightest(ana, [area]));
  }

  expect(brightness.flat()).toEqual([0, 0, 0, 0, 0, 0]);
});

test('shows nothing of the map on the bottom edge when the screen scale gives a fraction of a pixel', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const ana = await enterAsAna(browser, table.address, { viewport: { width: 1280, height: 701 }, deviceScaleFactor: 1.5 });
  await ana.getByRole('button', { name: 'Recolher o painel' }).click();
  await ana.getByRole('button', { name: 'Aproximar' }).click();
  await ana.getByRole('button', { name: 'Aproximar' }).click();

  const brightness = await readBrightest(ana, [{ x: 150, y: 1032, width: 1600, height: 20 }]);

  expect(brightness).toEqual([0]);
});

test('draws no light or shadow outside the map for the GM', async ({ page: gm, table }) => {
  await setUpTable(gm, table.setupAddress);
  const places = [{ column: 10, row: -0.7 }, { column: 1, row: -0.7 }, { column: 10, row: 14.7 }];
  const squares = await Promise.all(places.map((square) => findSquare(gm, square)));

  await expect.poll(() => readColors(gm, squares.map(([x, y]) => ({ x, y })))).toEqual([TABLE_GREEN, TABLE_GREEN, TABLE_GREEN]);
});
