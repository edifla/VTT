import { describe, expect, it } from 'vitest';
import { getSquareCenter, isInsideGrid, snapToGrid } from '../../src/index.js';

describe('grid', () => {
  it.each([
    { point: { x: 4.5, y: 2.5 }, square: { column: 4, row: 2 } },
    { point: { x: 4.99, y: 2.01 }, square: { column: 4, row: 2 } },
    { point: { x: 5, y: 3 }, square: { column: 5, row: 3 } },
    { point: { x: -0.1, y: 0 }, square: { column: -1, row: 0 } },
  ])('snaps ($point.x, $point.y) to its square', ({ point, square }) => {
    expect(snapToGrid(point)).toEqual(square);
  });

  it('finds the center of a square', () => {
    expect(getSquareCenter({ column: 4, row: 2 })).toEqual({ x: 4.5, y: 2.5 });
  });

  it.each([
    { column: 0, row: 0, expected: true },
    { column: 19, row: 14, expected: true },
    { column: 20, row: 14, expected: false },
    { column: 19, row: 15, expected: false },
    { column: -1, row: 0, expected: false },
    { column: 0, row: -1, expected: false },
    { column: 1.5, row: 0, expected: false },
    { column: Number.NaN, row: 0, expected: false },
  ])('tells whether ($column, $row) is inside a 20x15 map', ({ column, row, expected }) => {
    expect(isInsideGrid({ column, row }, { columns: 20, rows: 15 })).toBe(expected);
  });
});
