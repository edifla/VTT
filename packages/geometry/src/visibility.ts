import { getSquareCenter } from './grid.js';
import { getLightLevel } from './light.js';
import { isPathClear } from './segments.js';
import type { GridPosition } from './types/GridPosition.js';
import type { Point } from './types/Point.js';
import type { Sight } from './types/Sight.js';

const CORNER_OFFSET = 0.4;
const SAMPLE_DIRECTIONS: readonly Point[] = [
  { x: 0, y: 0 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
  { x: 1, y: 1 },
];

function getSamplePoints(square: GridPosition): Point[] {
  const center = getSquareCenter(square);
  return SAMPLE_DIRECTIONS.map(({ x, y }) => ({
    x: center.x + x * CORNER_OFFSET,
    y: center.y + y * CORNER_OFFSET,
  }));
}

export function isPointVisible(point: Point, { viewers, ...surroundings }: Sight): boolean {
  const isInSight = viewers.some((viewer) =>
    isPathClear({ from: getSquareCenter(viewer), to: point }, surroundings.walls),
  );
  return isInSight && getLightLevel(point, surroundings) !== 'dark';
}

export function isSquareVisible(square: GridPosition, sight: Sight): boolean {
  return getSamplePoints(square).some((point) => isPointVisible(point, sight));
}
