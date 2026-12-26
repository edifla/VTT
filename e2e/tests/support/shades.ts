import type { Page } from '@playwright/test';
import { findSquare } from './map.js';
import { readColors } from './readColors.js';

const PLACES = {
  bright: { column: 8, row: 1 },
  dim: { column: 5, row: 1 },
  outOfReach: { column: 1, row: 10 },
  shadowOfWall: { column: 8, row: 8 },
  behindWall: { column: 13, row: 6 },
};
export const BLACK = { bright: 'black', dim: 'black', outOfReach: 'black', shadowOfWall: 'black', behindWall: 'black' };
export const SEEN_BY_ANA = { ...BLACK, bright: 'bright', dim: 'dim' };
export const SEEN_BY_GM = { bright: 'bright', dim: 'dim', outOfReach: 'dark', shadowOfWall: 'dark', behindWall: 'dim' };
const SHADES = [{ name: 'black', least: 0 }, { name: 'dark', least: 5 }, { name: 'dim', least: 53 }, { name: 'bright', least: 105 }];

export async function readShades(page: Page): Promise<Record<string, string | undefined>> {
  const names = Object.keys(PLACES);
  const squares = await Promise.all(Object.values(PLACES).map((square) => findSquare(page, square)));
  const colors = await readColors(page, squares.map(([x, y]) => ({ x, y })));
  return Object.fromEntries(names.map((name, index) => [name, SHADES.findLast(({ least }) => (colors[index] ?? -1) >= least)?.name]));
}
