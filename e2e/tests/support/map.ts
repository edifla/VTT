import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

const COLUMNS = 20;
const ROWS = 15;
const BUTTONS_WIDTH = 68;
const PANEL_WIDTH = 320;

type Square = { column: number; row: number };

export async function findSquare(page: Page, { column, row }: Square): Promise<[number, number]> {
  const map = page.getByRole('img', { name: 'Mapa: Sala da tocha' });
  await expect(map).toHaveAttribute('aria-busy', 'false');
  const box = await map.boundingBox();
  if (!box) throw new Error('The map is not on the screen');
  const freeWidth = box.width - PANEL_WIDTH - BUTTONS_WIDTH * 2;
  const size = Math.min(freeWidth / COLUMNS, box.height / ROWS);
  const left = box.x + BUTTONS_WIDTH + (freeWidth - COLUMNS * size) / 2;
  const top = box.y + (box.height - ROWS * size) / 2;
  return [left + (column + 0.5) * size, top + (row + 0.5) * size];
}

export async function startDrag(page: Page, from: Square, to: Square): Promise<void> {
  await page.mouse.move(...(await findSquare(page, from)));
  await page.mouse.down();
  await page.mouse.move(...(await findSquare(page, to)), { steps: 5 });
}

export async function dragToken(page: Page, from: Square, to: Square): Promise<void> {
  await startDrag(page, from, to);
  await page.mouse.up();
}
