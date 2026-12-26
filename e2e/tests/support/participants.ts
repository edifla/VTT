import { expect } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';

export const GM_PASSWORD = 'tocha acesa';

export async function setUpTable(page: Page, setupAddress: string): Promise<void> {
  await page.goto(setupAddress);
  await page.getByLabel('Senha do mestre').fill(GM_PASSWORD);
  await page.getByLabel('Repita a senha').fill(GM_PASSWORD);
  await page.getByRole('button', { name: 'Definir senha e entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Jogadores' })).toBeVisible();
}

export async function registerAna(gm: Page): Promise<void> {
  await gm.getByLabel('Nome').fill('Ana');
  await gm.getByRole('button', { name: 'Cadastrar jogador' }).click();
  await expect(gm.getByRole('heading', { name: 'Ana' })).toBeVisible();
}

export async function giveWarriorToAna(gm: Page): Promise<void> {
  await registerAna(gm);
  await gm.getByLabel('Quem controla Guerreira').selectOption('Ana');
  await expect(gm.getByText('Guerreira foi entregue ao jogador.')).toBeVisible();
}

export async function enterAsAna(browser: Browser, address: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(address);
  await page.getByText('Ana', { exact: true }).click();
  await page.getByRole('button', { name: 'Entrar na mesa' }).click();
  await expect(page.getByRole('img', { name: /^Mapa/ })).toHaveAttribute('aria-busy', 'false');
  return page;
}

export async function openTable(gm: Page, browser: Browser, table: { address: string; setupAddress: string }): Promise<Page> {
  await setUpTable(gm, table.setupAddress);
  await giveWarriorToAna(gm);
  return enterAsAna(browser, table.address);
}
