import { Graphics } from 'pixi.js';
import type { SceneInfo } from '@vtt/shared';
import type { DropMarker } from '../types/DropMarker';
import { SQUARE_SIZE } from './scale';

const CHALK = 0xeef4f1;
const EMBER = 0xffb3a1;
const DARK = 0x16242a;
const LINE_WIDTH = 4;
const CROSS_MARGIN = 20;

export function createGrid({ columns, rows }: SceneInfo): Graphics {
  const grid = new Graphics();
  const width = columns * SQUARE_SIZE;
  const height = rows * SQUARE_SIZE;
  Array.from({ length: columns + 1 }, (_, column) => grid.moveTo(column * SQUARE_SIZE, 0).lineTo(column * SQUARE_SIZE, height));
  Array.from({ length: rows + 1 }, (_, row) => grid.moveTo(0, row * SQUARE_SIZE).lineTo(width, row * SQUARE_SIZE));
  return grid.stroke({ color: DARK, alpha: 0.35, width: 1, pixelLine: true });
}

export function drawMarker(marker: Graphics, { square, isBlocked }: DropMarker): void {
  const color = isBlocked ? EMBER : CHALK;
  const far = SQUARE_SIZE - CROSS_MARGIN;
  marker.clear().position.set(square.column * SQUARE_SIZE, square.row * SQUARE_SIZE);
  marker.rect(0, 0, SQUARE_SIZE, SQUARE_SIZE).fill({ color, alpha: 0.3 }).stroke({ color, width: LINE_WIDTH, alignment: 1 });
  if (!isBlocked) return;
  marker.moveTo(CROSS_MARGIN, CROSS_MARGIN).lineTo(far, far).moveTo(far, CROSS_MARGIN).lineTo(CROSS_MARGIN, far);
  marker.stroke({ color, width: LINE_WIDTH + LINE_WIDTH });
}
