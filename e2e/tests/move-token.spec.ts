import { expect } from '@playwright/test';
import { dragToken, startDrag } from './support/map.js';
import { enterAsAna, giveWarriorToAna, setUpTable } from './support/participants.js';
import { test } from './support/table.js';

const START = { column: 7, row: 4 };

test('shows the move of the player to the GM only after the token is released', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  const ana = await enterAsAna(browser, table.address);

  await startDrag(ana, START, { column: 5, row: 6 });
  await expect(ana.getByRole('button', { name: 'Guerreira, coluna 8, linha 5' })).toBeVisible();
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 8, linha 5' })).toBeVisible();
  await ana.mouse.up();

  await expect(ana.getByText('Guerreira: coluna 6, linha 7.')).toBeVisible();
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 6, linha 7' })).toBeVisible();
});

test('stops the player at the wall, by mouse and keyboard, but not the GM', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  const ana = await enterAsAna(browser, table.address);

  await dragToken(ana, START, { column: 12, row: 5 });
  await expect(ana.getByText('Movimento bloqueado.')).toBeVisible();
  await dragToken(ana, START, { column: 9, row: 4 });
  await expect(ana.getByText('Guerreira: coluna 10, linha 5.')).toBeVisible();
  await ana.keyboard.press('ArrowRight');
  await expect(ana.getByText('Movimento bloqueado.')).toBeVisible();
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 10, linha 5' })).toBeVisible();

  await dragToken(gm, { column: 9, row: 4 }, { column: 11, row: 4 });

  await expect(ana.getByRole('button', { name: 'Guerreira, coluna 12, linha 5' })).toBeVisible();
});

test('shows a token behind the wall only when the player goes around it', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  const ana = await enterAsAna(browser, table.address);
  await expect(ana.getByText('Goblin')).toBeHidden();

  await dragToken(ana, START, { column: 7, row: 1 });

  await expect(ana.getByText('Goblin')).toBeVisible();
});
