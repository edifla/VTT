import { getSquareCenter } from './grid.js';
import { isPathClear } from './segments.js';
import type { GridPosition } from './types/GridPosition.js';
import type { Segment } from './types/Segment.js';

export function isMovementBlocked(from: GridPosition, to: GridPosition, walls: readonly Segment[]): boolean {
  return !isPathClear({ from: getSquareCenter(from), to: getSquareCenter(to) }, walls);
}
