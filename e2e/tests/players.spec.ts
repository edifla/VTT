import { expect } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { dragToken } from './support/map.js';
import { enterAsAna, leaveTable, openPlayers, registerAna, setUpTable } from './support/participants.js';
import { test } from './support/table.js';

const SCREEN = { width: 1024, height: 640 };
const FAR = 5000;
const KEY_PRESSES = 40;
const NAMES = Array.from({ length: 12 }, (_, index) => `Jogador de nome bem comprido ${index + 1}`.slice(-30));

async function dragTitle(title: Locator, x: number, y: number): Promise<void> {
  const { mouse } = title.page();
  const box = await title.boundingBox();
  if (!box) throw new Error('The window is not on the screen');
  const start = { x: box.x + 20, y: box.y + 20 };
  await mouse.move(start.x, start.y);
  await mouse.down();
  await mouse.move(start.x + x, start.y + y, { steps: 4 });
}

test('shows the list to everyone and updates it when a player enters and leaves', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const roster = gm.getByRole('region', { name: 'Na mesa' }).getByRole('listitem');
  await expect(roster).toHaveText(['Mestrevocê', 'Anafora']);

  const ana = await enterAsAna(browser, table.address);
  await expect(ana.getByRole('region', { name: 'Na mesa' }).getByRole('listitem')).toHaveText(['Mestre', 'Anavocê']);
  await expect(roster).toHaveText(['Mestrevocê', 'Ana']);
  await leaveTable(ana);

  await expect(roster).toHaveText(['Mestrevocê', 'Anafora']);
});

test('scrolls a long list inside, away from the tools, and cuts long names', async ({ page: gm, table }) => {
  await gm.setViewportSize(SCREEN);
  await setUpTable(gm, table.setupAddress);
  const headers = { origin: table.address };
  for (const name of NAMES) expect((await gm.request.post(`${table.address}/api/players`, { headers, data: { name } })).status()).toBe(201);
  const roster = gm.getByRole('region', { name: 'Na mesa' });
  await expect(roster.getByRole('listitem')).toHaveCount(NAMES.length + 1);

  const box = await roster.boundingBox();
  const tools = await gm.getByRole('group', { name: 'Ferramentas' }).boundingBox();
  const name = roster.getByTitle(NAMES[0] ?? '');
  await roster.getByRole('list').press('End');

  expect(box?.y).toBeGreaterThan((tools?.y ?? SCREEN.height) + (tools?.height ?? 0));
  expect(await name.evaluate(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth)).toBe(true);
  await expect(roster.getByTitle(NAMES.at(-1) ?? '')).toBeInViewport({ ratio: 1 });
});

test('moves the window by the title without losing it, while the map keeps working', async ({ page: gm, table }) => {
  await gm.setViewportSize(SCREEN);
  await setUpTable(gm, table.setupAddress);
  const title = (await openPlayers(gm)).getByRole('button', { name: 'Jogadores' });

  for (const [x, y] of [[-FAR, -FAR], [FAR, FAR], [FAR, -FAR]] as const) {
    await dragTitle(title, x, y);
    await gm.mouse.up();
    await expect(title).toBeInViewport({ ratio: 1 });
  }
  await dragToken(gm, { column: 7, row: 4 }, { column: 3, row: 2 });

  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 4, linha 3' })).toBeVisible();
  await gm.setViewportSize({ width: SCREEN.width / 2, height: SCREEN.height / 2 });
  await expect(title).toBeInViewport({ ratio: 1 });
});

test('moves the window with the keyboard and puts it back when a drag is cancelled', async ({ page: gm, table }) => {
  await gm.setViewportSize(SCREEN);
  await setUpTable(gm, table.setupAddress);
  const players = await openPlayers(gm);
  const title = players.getByRole('button', { name: 'Jogadores' });
  for (let press = 0; press < KEY_PRESSES; press += 1) await gm.keyboard.press('ArrowRight');
  const atTheEdge = await players.boundingBox();

  await gm.keyboard.press('ArrowLeft');
  const moved = await players.boundingBox();
  await dragTitle(title, -200, 30);
  await gm.keyboard.press('Escape');

  expect((atTheEdge?.x ?? 0) + (atTheEdge?.width ?? 0)).toBe(SCREEN.width);
  expect(moved?.x).toBe((atTheEdge?.x ?? 0) - 24);
  await expect.poll(() => players.boundingBox()).toEqual(moved);
  await gm.mouse.up();
  await gm.keyboard.press('Escape');
  await expect(players).toBeHidden();
  await expect(gm.getByRole('region', { name: 'Na mesa' }).getByRole('button', { name: 'Gerenciar jogadores' })).toBeFocused();
});
