import { expect } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';
import { dragToken, findSquare } from './support/map.js';
import { enterAsAna, giveWarriorToAna, registerAna, setUpTable } from './support/participants.js';
import { readColors } from './support/readColors.js';
import { test } from './support/table.js';

const PLACES = {
  bright: { column: 8, row: 1 },
  dim: { column: 5, row: 1 },
  outOfReach: { column: 1, row: 10 },
  shadowOfWall: { column: 8, row: 8 },
  behindWall: { column: 13, row: 6 },
};
const BLACK = { bright: 'black', dim: 'black', outOfReach: 'black', shadowOfWall: 'black', behindWall: 'black' };
const SEEN_BY_ANA = { ...BLACK, bright: 'bright', dim: 'dim' };
const SEEN_BY_GM = { bright: 'bright', dim: 'dim', outOfReach: 'dark', shadowOfWall: 'dark', behindWall: 'dim' };
const SCREENS = [{ change: 'grows', width: 1920, height: 1080 }, { change: 'shrinks', width: 1000, height: 600 }];
const SHADES = [{ name: 'black', least: 0 }, { name: 'dark', least: 5 }, { name: 'dim', least: 53 }, { name: 'bright', least: 105 }];

async function readShades(page: Page): Promise<Record<string, string | undefined>> {
  const names = Object.keys(PLACES);
  const squares = await Promise.all(Object.values(PLACES).map((square) => findSquare(page, square)));
  const colors = await readColors(page, squares.map(([x, y]) => ({ x, y })));
  return Object.fromEntries(names.map((name, index) => [name, SHADES.findLast(({ least }) => (colors[index] ?? -1) >= least)?.name]));
}

async function openTable(gm: Page, browser: Browser, table: { address: string; setupAddress: string }): Promise<Page> {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  return enterAsAna(browser, table.address);
}

test('shows the player only what is lit and in sight, and the whole map to the GM', async ({ page: gm, table, browser }) => {
  const ana = await openTable(gm, browser, table);

  await expect.poll(() => readShades(ana)).toEqual(SEEN_BY_ANA);
  await expect.poll(() => readShades(gm)).toEqual(SEEN_BY_GM);
});

SCREENS.forEach(({ change, width, height }) => {
  test(`keeps light and darkness in place when the screen ${change}`, async ({ page: gm, table, browser }) => {
    const ana = await openTable(gm, browser, table);
    await expect.poll(() => readShades(ana)).toEqual(SEEN_BY_ANA);
    await expect.poll(() => readShades(gm)).toEqual(SEEN_BY_GM);

    await Promise.all([ana, gm].map((page) => page.setViewportSize({ width, height })));

    await expect.poll(() => readShades(ana)).toEqual(SEEN_BY_ANA);
    await expect.poll(() => readShades(gm)).toEqual(SEEN_BY_GM);
  });
});

test('reveals the other side of the wall when the player goes around it', async ({ page: gm, table, browser }) => {
  const ana = await openTable(gm, browser, table);

  await dragToken(ana, { column: 7, row: 4 }, { column: 7, row: 1 });
  await expect(ana.getByText('Guerreira: coluna 8, linha 2.')).toBeVisible();
  await dragToken(ana, { column: 7, row: 1 }, { column: 11, row: 1 });

  await expect.poll(() => readShades(ana)).toMatchObject({ behindWall: 'dim' });
});

test('puts out and lights the torch for everyone, but only the GM can do it', async ({ page: gm, table, browser }) => {
  const ana = await openTable(gm, browser, table);
  await expect(ana.getByRole('heading', { name: 'Luzes' })).toBeHidden();

  await gm.getByRole('button', { name: 'Apagar Tocha' }).click();
  await expect(gm.getByText('Tocha: luz apagada.')).toBeVisible();
  await expect.poll(() => readShades(ana)).toEqual(BLACK);
  await expect(ana.getByRole('button', { name: /Guerreira/ })).toBeVisible();
  await expect.poll(() => readShades(gm)).toMatchObject({ bright: 'dark', outOfReach: 'dark' });

  await gm.getByRole('button', { name: 'Acender Tocha' }).click();
  await expect.poll(() => readShades(ana)).toMatchObject({ bright: 'bright', dim: 'dim' });
});

test('shows a dark scene and a notice to a player without a token', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const ana = await enterAsAna(browser, table.address);

  await expect(ana.getByText('O mestre ainda não entregou um token a você.')).toBeVisible();
  await expect.poll(() => readShades(ana)).toEqual(BLACK);
});
