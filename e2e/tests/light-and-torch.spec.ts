import { expect } from '@playwright/test';
import { dragToken } from './support/map.js';
import { enterAsAna, openTable, registerAna, setUpTable } from './support/participants.js';
import { BLACK, readShades, SEEN_BY_ANA, SEEN_BY_GM } from './support/shades.js';
import { test } from './support/table.js';

const SCREENS = [{ change: 'grows', width: 1920, height: 1080 }, { change: 'shrinks', width: 1000, height: 600 }];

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
  const torch = gm.getByRole('switch', { name: 'Tocha' });
  await expect(ana.getByRole('button', { name: 'Selecionar' })).toBeVisible();
  await expect(ana.getByRole('button', { name: 'Luzes' })).toHaveCount(0);

  await gm.getByRole('button', { name: 'Luzes' }).click();
  await expect(gm.getByText('Acesa, alcança 12 m')).toBeVisible();
  await torch.click();
  await expect(gm.getByText('Tocha: luz apagada.')).toBeVisible();
  await expect.poll(() => readShades(ana)).toEqual(BLACK);
  await expect(ana.getByRole('button', { name: /Guerreira/ })).toBeVisible();
  await expect.poll(() => readShades(gm)).toMatchObject({ bright: 'dark', outOfReach: 'dark' });

  await torch.click();
  await expect.poll(() => readShades(ana)).toMatchObject({ bright: 'bright', dim: 'dim' });
  await gm.getByRole('button', { name: 'Selecionar' }).click();
  await expect(torch).toBeHidden();
});

test('controls the torch with the keyboard alone', async ({ page: gm, table }) => {
  await setUpTable(gm, table.setupAddress);
  await gm.getByRole('button', { name: 'Selecionar' }).focus();

  await gm.keyboard.press('Tab');
  await gm.keyboard.press('Enter');
  await gm.keyboard.press('Tab');
  await gm.keyboard.press('Space');

  await expect(gm.getByRole('switch', { name: 'Tocha', checked: false })).toBeFocused();
  await expect(gm.getByText('Apagada, alcança 12 m')).toBeVisible();
  await gm.keyboard.press('Shift+Tab');
  await gm.keyboard.press('Shift+Tab');
  await gm.keyboard.press('Enter');
  await expect(gm.getByRole('region', { name: 'Luzes' })).toBeHidden();
});

test('shows a dark scene and a notice to a player without a token', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const ana = await enterAsAna(browser, table.address);

  await expect(ana.getByText('O mestre ainda não entregou um token a você.')).toBeVisible();
  await expect.poll(() => readShades(ana)).toEqual(BLACK);
});

test('keeps hidden areas dark after the browser recovers the graphics card', async ({ page: gm, table, browser }) => {
  const ana = await openTable(gm, browser, table);
  await expect.poll(() => readShades(ana)).toEqual(SEEN_BY_ANA);

  await ana.locator('canvas').evaluate(async (canvas: HTMLCanvasElement) => {
    const graphics = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context');
    const isRestored = new Promise((resolve) => { canvas.addEventListener('webglcontextrestored', resolve); });
    graphics?.loseContext();
    setTimeout(() => { graphics?.restoreContext(); });
    await isRestored;
  });
  await ana.getByRole('button', { name: /Guerreira/ }).press('Enter');

  await expect.poll(() => readShades(ana)).toEqual(SEEN_BY_ANA);
});
