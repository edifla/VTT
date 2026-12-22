import type { GridPosition } from './types/GridPosition.js';
import type { GridSize } from './types/GridSize.js';
import type { Point } from './types/Point.js';

const HALF_SQUARE = 0.5;

function isIndexWithin(index: number, count: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < count;
}

export function snapToGrid(point: Point): GridPosition {
  return { column: Math.floor(point.x), row: Math.floor(point.y) };
}

export function getSquareCenter({ column, row }: GridPosition): Point {
  return { x: column + HALF_SQUARE, y: row + HALF_SQUARE };
}

export function isInsideGrid({ column, row }: GridPosition, { columns, rows }: GridSize): boolean {
  return isIndexWithin(column, columns) && isIndexWithin(row, rows);
}
