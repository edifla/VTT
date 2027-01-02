import { expect } from '@playwright/test';
import { dragToken } from './support/map.js';
import { enterAsAna, giveWarriorToAna, leaveTable, setUpTable } from './support/participants.js';
import { test } from './support/table.js';

const NOTICE = 'Conexão perdida. Tentando reconectar… Até lá, nada pode ser alterado.';
const RECONNECTION_LIMIT_MS = 15_000;

test('continues from where it stopped after the server restarts', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  const ana = await enterAsAna(browser, table.address);
  await dragToken(ana, { column: 7, row: 4 }, { column: 5, row: 6 });
  await expect(ana.getByText('Guerreira: coluna 6, linha 7.')).toBeVisible();
  await gm.getByRole('button', { name: 'Luzes' }).click();
  await gm.getByRole('switch', { name: 'Tocha' }).click();
  await expect(gm.getByText('Tocha: luz apagada.')).toBeVisible();

  const map = ana.getByRole('img', { name: /^Mapa/ });
  const mapBox = await map.boundingBox();

  const exitCode = await table.stop();
  await expect(ana.getByText(NOTICE)).toBeVisible();
  await expect(gm.getByText(NOTICE)).toBeVisible();
  expect(await map.boundingBox()).toEqual(mapBox);
  await dragToken(ana, { column: 5, row: 6 }, { column: 2, row: 2 });
  await ana.keyboard.press('ArrowLeft');
  await expect(ana.getByText('Sem conexão com o servidor. Nada mudou.')).toBeVisible();
  await table.start();

  await expect(ana.getByText(NOTICE)).toBeHidden({ timeout: RECONNECTION_LIMIT_MS });
  await expect(gm.getByText(NOTICE)).toBeHidden({ timeout: RECONNECTION_LIMIT_MS });
  expect(exitCode).toBe(0);
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 6, linha 7' })).toBeVisible();
  await expect(gm.getByRole('switch', { name: 'Tocha', checked: false })).toBeVisible();
  await dragToken(ana, { column: 5, row: 6 }, { column: 4, row: 6 });
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 5, linha 7' })).toBeVisible();
});

test('keeps the token of an absent player, and the GM can move it', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  const ana = await enterAsAna(browser, table.address);
  await leaveTable(ana);
  await expect(gm.getByRole('region', { name: 'Na mesa' })).toContainText('Anafora');

  await dragToken(gm, { column: 7, row: 4 }, { column: 3, row: 2 });
  await expect(gm.getByText('Guerreira: coluna 4, linha 3.')).toBeVisible();
  const returned = await enterAsAna(browser, table.address);

  await expect(returned.getByRole('button', { name: 'Guerreira, coluna 4, linha 3' })).toBeVisible();
});
