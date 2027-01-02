import { expect } from '@playwright/test';
import type { Browser, BrowserContextOptions, Locator, Page } from '@playwright/test';

export const GM_PASSWORD = 'tocha acesa';

export async function setUpTable(page: Page, setupAddress: string): Promise<void> {
  await page.goto(setupAddress);
  await page.getByLabel('Senha do mestre').fill(GM_PASSWORD);
  await page.getByLabel('Repita a senha').fill(GM_PASSWORD);
  await page.getByRole('button', { name: 'Definir senha e entrar' }).click();
  await expect(page.getByRole('region', { name: 'Na mesa' })).toBeVisible();
}

export async function openPlayers(gm: Page): Promise<Locator> {
  await gm.getByRole('region', { name: 'Na mesa' }).getByRole('button', { name: 'Gerenciar jogadores' }).click();
  const players = gm.getByRole('dialog', { name: 'Jogadores' });
  await expect(players.getByRole('button', { name: 'Jogadores' })).toBeFocused();
  return players;
}

export async function registerPlayer(gm: Page, name: string): Promise<void> {
  const players = await openPlayers(gm);
  await players.getByLabel('Nome').fill(name);
  await players.getByRole('button', { name: 'Cadastrar jogador' }).click();
  await expect(players.getByRole('heading', { name })).toBeVisible();
  await gm.keyboard.press('Escape');
  await expect(players).toBeHidden();
}

export async function registerAna(gm: Page): Promise<void> {
  await registerPlayer(gm, 'Ana');
}

export async function giveToken(gm: Page, token: string, player: string): Promise<void> {
  await gm.getByRole('button', { name: `${token}, coluna` }).press('Shift+F10');
  await gm.getByRole('menuitemradio', { name: player }).click();
  await expect(gm.getByRole('menuitemradio', { name: player, checked: true })).toBeVisible();
  await gm.keyboard.press('Escape');
}

export async function giveWarriorToAna(gm: Page): Promise<void> {
  await registerAna(gm);
  await giveToken(gm, 'Guerreira', 'Ana');
}

export async function enterTable(page: Page, address: string, name: string): Promise<void> {
  await page.goto(address);
  await page.getByText(name, { exact: true }).click();
  await page.getByRole('button', { name: 'Entrar na mesa' }).click();
  await expect(page.getByRole('img', { name: /^Mapa/ })).toHaveAttribute('aria-busy', 'false');
}

export async function enterAsAna(browser: Browser, address: string, options?: BrowserContextOptions): Promise<Page> {
  const page = await (await browser.newContext(options)).newPage();
  await enterTable(page, address, 'Ana');
  return page;
}

export async function openTable(gm: Page, browser: Browser, table: { address: string; setupAddress: string }): Promise<Page> {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  return enterAsAna(browser, table.address);
}

export async function leaveTable(page: Page): Promise<void> {
  const settings = page.getByRole('button', { name: 'Ajustes' });
  if ((await settings.getAttribute('aria-expanded')) === 'false') await settings.press('Enter');
  await page.getByRole('button', { name: 'Sair da mesa' }).press('Enter');
}
