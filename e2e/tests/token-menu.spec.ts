import { expect } from '@playwright/test';
import { dragToken, findSquare } from './support/map.js';
import { enterAsAna, openTable, registerAna, setUpTable } from './support/participants.js';
import { test } from './support/table.js';

const WARRIOR = { column: 7, row: 4 };
const GOBLIN = { column: 12, row: 4 };
const LAST_SQUARE = { column: 19, row: 14 };
const SMALL_SCREEN = { width: 1024, height: 640 };

test('selects, hands over and moves a token with the mouse, without any panel', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const ana = await enterAsAna(browser, table.address);
  await expect(ana.getByText('O mestre ainda não entregou um token a você.')).toBeVisible();
  await gm.mouse.click(...(await findSquare(gm, GOBLIN)));
  await expect(gm.getByRole('button', { name: /^Goblin/, pressed: true })).toBeVisible();

  await gm.mouse.click(...(await findSquare(gm, WARRIOR)), { button: 'right' });
  const menu = gm.getByRole('menu', { name: 'Guerreira' });
  await expect(menu.getByRole('menuitemradio', { name: 'Só o mestre', checked: true })).toBeFocused();
  await menu.getByRole('menuitemradio', { name: 'Ana' }).click();
  await expect(menu.getByRole('menuitemradio', { name: 'Ana', checked: true })).toBeVisible();
  await gm.mouse.click(...(await findSquare(gm, { column: 2, row: 12 })));
  await expect(menu).toBeHidden();

  await expect(ana.getByText('O mestre ainda não entregou um token a você.')).toBeHidden();
  await dragToken(ana, WARRIOR, { column: 5, row: 6 });
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 6, linha 7' })).toBeVisible();
});

test('hands over, selects and moves a token with the keyboard alone', async ({ page: gm, table, browser }) => {
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const ana = await enterAsAna(browser, table.address);
  await gm.getByRole('application', { name: 'Vista do mapa' }).focus();
  await gm.keyboard.press('Tab');
  await expect(gm.getByRole('button', { name: /^Guerreira/ })).toBeFocused();

  await gm.keyboard.press('Shift+F10');
  await gm.keyboard.press('ArrowDown');
  await gm.keyboard.press('Enter');
  await expect(gm.getByRole('menuitemradio', { name: 'Ana', checked: true })).toBeVisible();
  await gm.keyboard.press('Escape');
  await expect(gm.getByRole('button', { name: /^Guerreira/ })).toBeFocused();

  await ana.getByRole('application', { name: 'Vista do mapa' }).focus();
  await ana.keyboard.press('Tab');
  await ana.keyboard.press('Enter');
  await ana.keyboard.press('ArrowLeft');
  await expect(ana.getByText('Guerreira: coluna 7, linha 5.')).toBeVisible();
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 7, linha 5' })).toBeVisible();
});

test('shows a player no menu, neither of the table nor of the browser', async ({ page: gm, table, browser }) => {
  const ana = await openTable(gm, browser, table);
  await ana.evaluate(() => { window.addEventListener('contextmenu', ({ defaultPrevented }) => { document.title = `prevented: ${defaultPrevented}`; }); });

  await ana.mouse.click(...(await findSquare(ana, WARRIOR)), { button: 'right' });

  await expect(ana).toHaveTitle('prevented: true');
  await expect(ana.getByRole('menu')).toHaveCount(0);
  await expect(ana.getByText('Quem controla')).toHaveCount(0);
});

test('keeps the whole menu on the screen for a token in the corner', async ({ page: gm, table }) => {
  await gm.setViewportSize(SMALL_SCREEN);
  await setUpTable(gm, table.setupAddress);
  await registerAna(gm);
  const corner = await findSquare(gm, LAST_SQUARE);
  await dragToken(gm, WARRIOR, LAST_SQUARE);
  await expect(gm.getByRole('button', { name: 'Guerreira, coluna 20, linha 15' })).toBeVisible();

  await gm.mouse.click(...corner, { button: 'right' });

  await expect(gm.getByRole('heading', { name: 'Guerreira' })).toBeInViewport({ ratio: 1 });
  await expect(gm.getByRole('menu', { name: 'Guerreira' })).toBeInViewport({ ratio: 1 });
});
