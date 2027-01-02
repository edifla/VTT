import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openTable, setUpTable } from './support/participants.js';
import { test } from './support/table.js';

const SCREENS = [{ width: 1024, height: 640 }, { width: 1440, height: 900 }];
const LOST = 'Conexão perdida. Tentando reconectar… Até lá, nada pode ser alterado.';

async function findBlockedButtons(page: Page): Promise<string[]> {
  return page.getByRole('group').getByRole('button').evaluateAll((buttons) => buttons.flatMap((button) => {
    const { left, top, width, height } = button.getBoundingClientRect();
    const reached = document.elementFromPoint(left + width / 2, top + height / 2);
    return button.contains(reached) ? [] : [button.ariaLabel ?? ''];
  }));
}

SCREENS.forEach((screen) => {
  test(`fills the window without scrolling or covering buttons at ${screen.width} x ${screen.height}`, async ({ page: gm, table, browser }) => {
    const ana = await openTable(gm, browser, table);

    for (const page of [gm, ana]) {
      await page.setViewportSize(screen);
      if (page === gm) await gm.getByRole('button', { name: 'Luzes' }).click();
      const map = page.getByRole('img', { name: /^Mapa/ });
      await expect.poll(() => map.boundingBox()).toEqual({ x: 0, y: 0, ...screen });
      expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([screen.width, screen.height]);
      expect(await findBlockedButtons(page)).toEqual([]);
      await page.getByRole('button', { name: 'Recolher o painel' }).click();
      expect(await findBlockedButtons(page)).toEqual([]);
    }
  });
});

test('remembers the collapsed panel after a reload, and opens it from a tab', async ({ page, table }) => {
  await setUpTable(page, table.setupAddress);
  await page.getByRole('button', { name: 'Mesa' }).click();

  await page.reload();

  await expect(page.getByRole('button', { name: 'Mesa', expanded: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Jogadores' })).toBeHidden();
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await expect(page.getByText('Você conduz esta mesa.')).toBeVisible();
});

test('keeps the notice of a lost connection away from tools and tabs', async ({ page, table }) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await setUpTable(page, table.setupAddress);
  await page.getByRole('button', { name: 'Luzes' }).click();
  await table.stop();
  await expect(page.getByText(LOST)).toBeVisible();

  const blocked = await findBlockedButtons(page);
  const notice = await page.getByText(LOST).boundingBox();
  const lights = await page.getByRole('region', { name: 'Luzes' }).boundingBox();

  expect(blocked).toEqual([]);
  expect(notice?.x).toBeGreaterThan((lights?.x ?? 0) + (lights?.width ?? 0));
});
