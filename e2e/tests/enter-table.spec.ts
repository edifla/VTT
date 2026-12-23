import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './support/table.js';

const GM_PASSWORD = 'tocha acesa';

async function setUpTable(page: Page, setupAddress: string): Promise<void> {
  await page.goto(setupAddress);
  await page.getByLabel('Senha do mestre').fill(GM_PASSWORD);
  await page.getByLabel('Repita a senha').fill(GM_PASSWORD);
  await page.getByRole('button', { name: 'Definir senha e entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Jogadores' })).toBeVisible();
}

test('lets the GM register a player, who enters from another browser', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  const player = await (await browser.newContext()).newPage();
  await player.goto(table.address);
  await expect(player.getByText('Peça ao mestre para cadastrar você')).toBeVisible();

  await gm.getByLabel('Nome').fill('Ana');
  await gm.getByLabel('Senha (opcional)').fill('vela');
  await gm.getByRole('button', { name: 'Cadastrar jogador' }).click();
  await expect(gm.getByRole('heading', { name: 'Ana' })).toBeVisible();
  await player.getByRole('button', { name: 'Atualizar lista' }).click();
  await player.getByText('Ana', { exact: true }).click();
  await player.getByLabel('Senha').fill('errada');
  await player.getByRole('button', { name: 'Entrar na mesa' }).click();
  await expect(player.getByRole('alert')).toContainText('Confira o nome e a senha');
  await player.getByLabel('Senha').fill('vela');
  await player.getByRole('button', { name: 'Entrar na mesa' }).click();

  await expect(player.getByText('Você entrou na mesa.')).toBeVisible();
  await expect(player.getByRole('heading', { name: 'Jogadores' })).toBeHidden();
});

test('works with the keyboard alone', async ({ page, table }) => {
  await page.goto(table.setupAddress);
  await expect(page.getByLabel('Senha do mestre')).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.type(GM_PASSWORD);
  await page.keyboard.press('Tab');
  await page.keyboard.type(GM_PASSWORD);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Jogadores' })).toBeVisible();
  await page.getByLabel('Nome').focus();
  await page.keyboard.type('Ana');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Ana' })).toBeVisible();
  await page.getByRole('button', { name: 'Sair' }).press('Enter');
  await expect(page.getByRole('radio', { name: 'Ana' })).toBeVisible();

  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  await expect(page.getByText('Você entrou na mesa.')).toBeVisible();
});

test('keeps the GM in after a reload and hides the code from the address', async ({ page, table }) => {
  await setUpTable(page, table.setupAddress);

  await page.reload();

  await expect(page.getByRole('heading', { name: 'Jogadores' })).toBeVisible();
  expect(page.url()).toBe(`${table.address}/`);
});

test('shows the GM who is at the table and ends the access of a removed player', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await gm.getByLabel('Nome').fill('Ana');
  await gm.keyboard.press('Enter');
  const ana = gm.getByRole('listitem').filter({ hasText: 'Ana' });
  await expect(ana).toContainText('Fora da mesa');
  const player = await (await browser.newContext()).newPage();
  await player.goto(table.address);
  await player.getByText('Ana', { exact: true }).click();
  await player.getByRole('button', { name: 'Entrar na mesa' }).click();
  await expect(ana).toContainText('Na mesa');
  const other = await (await browser.newContext()).newPage();
  await other.goto(table.address);
  await expect(other.getByRole('radio', { name: 'Ana em uso' })).toBeDisabled();

  await gm.getByRole('button', { name: 'Remover Ana' }).click();
  await gm.getByRole('button', { name: 'Remover jogador' }).click();

  await expect(player.getByText('Sua sessão terminou. Entre de novo.')).toBeVisible();
});
