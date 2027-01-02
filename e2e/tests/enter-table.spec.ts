import { expect } from '@playwright/test';
import { GM_PASSWORD, leaveTable, openPlayers, setUpTable } from './support/participants.js';
import { test } from './support/table.js';

test('lets the GM register a player, who enters from another browser', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  const player = await (await browser.newContext()).newPage();
  await player.goto(table.address);
  await expect(player.getByText('Peça ao mestre para cadastrar você')).toBeVisible();

  await openPlayers(gm);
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

  await expect(player.getByRole('img', { name: 'Mapa: Sala da tocha' })).toBeVisible();
  await expect(player.getByRole('region', { name: 'Na mesa' })).toContainText('Anavocê');
  await expect(player.getByRole('button', { name: 'Gerenciar jogadores' })).toHaveCount(0);
});

test('works with the keyboard alone', async ({ page, table }) => {
  await page.goto(table.setupAddress);
  await expect(page.getByLabel('Senha do mestre')).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.type(GM_PASSWORD);
  await page.keyboard.press('Tab');
  await page.keyboard.type(GM_PASSWORD);
  await page.keyboard.press('Enter');
  await page.getByRole('region', { name: 'Na mesa' }).getByRole('button', { name: 'Gerenciar jogadores' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Jogadores', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Ana');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Ana' })).toBeVisible();
  await page.keyboard.press('Escape');
  await leaveTable(page);
  await expect(page.getByRole('radio', { name: 'Ana' })).toBeVisible();

  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('img', { name: 'Mapa: Sala da tocha' })).toBeVisible();
});

test('keeps the GM in after a reload and hides the code from the address', async ({ page, table }) => {
  await setUpTable(page, table.setupAddress);

  await page.reload();

  await expect(page.getByRole('region', { name: 'Na mesa' })).toContainText('Mestrevocê');
  expect(page.url()).toBe(`${table.address}/`);
});

test('shows the GM who is at the table and ends the access of a removed player', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  const players = await openPlayers(gm);
  await gm.getByLabel('Nome').fill('Ana');
  await gm.keyboard.press('Enter');
  const ana = players.getByRole('listitem');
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
