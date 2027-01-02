import { AxeBuilder } from '@axe-core/playwright';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openPlayers, openTable } from './support/participants.js';
import { test } from './support/table.js';

const LOST = /^Conexão perdida/;

async function findProblems(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id}: ${html}`));
}

test('finds no accessibility problems on the table of the GM and of the player', async ({ page: gm, table, browser }) => {
  const ana = await openTable(gm, browser, table);
  await gm.getByRole('button', { name: /^Goblin/ }).press('Shift+F10');
  expect(await findProblems(gm)).toEqual([]);
  await gm.keyboard.press('Escape');
  await gm.getByRole('button', { name: 'Luzes' }).click();
  await expect(gm.getByRole('switch', { name: 'Tocha' })).toBeVisible();

  expect(await findProblems(gm)).toEqual([]);
  await openPlayers(gm);
  expect(await findProblems(gm)).toEqual([]);
  await gm.getByRole('button', { name: 'Editar Ana' }).click();
  expect(await findProblems(gm)).toEqual([]);
  await gm.keyboard.press('Escape');

  for (const page of [gm, ana]) {
    await expect(page.getByRole('button', { name: 'Ajustes', expanded: true })).toBeVisible();
    expect(await findProblems(page)).toEqual([]);
    await page.getByRole('button', { name: 'Recolher o painel' }).click();
    expect(await findProblems(page)).toEqual([]);
  }
});

test('finds no accessibility problems while the connection is lost', async ({ page: gm, table, browser }) => {
  const ana = await openTable(gm, browser, table);
  await gm.getByRole('button', { name: 'Luzes' }).click();
  await table.stop();

  for (const page of [gm, ana]) {
    await expect(page.getByText(LOST)).toBeVisible();
    expect(await findProblems(page)).toEqual([]);
  }
});
