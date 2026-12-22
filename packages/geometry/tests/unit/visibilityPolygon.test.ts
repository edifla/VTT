import { describe, expect, it } from 'vitest';
import { getVisibilityPolygon } from '../../src/index.js';
import type { Segment } from '../../src/index.js';
import { isPathClear } from '../../src/segments.js';
import { createRandom, createWall, getArea, isInsidePolygon } from '../support/builders.js';

const SIZE = 20;
const BOUNDS = { topLeft: { x: 0, y: 0 }, bottomRight: { x: SIZE, y: SIZE } };
const ORIGIN = { x: 10.5, y: 10.5 };
const BORDER_ORIGINS = [
  { x: 0, y: 5.5 },
  { x: SIZE, y: 5.5 },
  { x: 5.5, y: 0 },
  { x: 5.5, y: SIZE },
  { x: 0, y: 0 },
  { x: SIZE, y: 0 },
  { x: 0, y: SIZE },
  { x: SIZE, y: SIZE },
];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const EDGE_MARGIN = 0.001;

function createRandomWalls(random: () => number): Segment[] {
  const pick = () => Math.floor(random() * (SIZE + 1));
  return Array.from({ length: 12 }, () => createWall([pick(), pick()], [pick(), pick()]));
}

function isFarFromEdges({ from, to: point }: Segment, walls: readonly Segment[]): boolean {
  const nearby = [-EDGE_MARGIN, EDGE_MARGIN].flatMap((offset) => [
    { x: point.x + offset, y: point.y },
    { x: point.x, y: point.y + offset },
  ]);
  const isClear = isPathClear({ from, to: point }, walls);
  return nearby.every((other) => isPathClear({ from, to: other }, walls) === isClear);
}

describe('getVisibilityPolygon', () => {
  it('covers the whole area without walls', () => {
    const polygon = getVisibilityPolygon(ORIGIN, { bounds: BOUNDS, walls: [] });

    expect(getArea(polygon)).toBeCloseTo(SIZE * SIZE, 3);
  });

  it.each(BORDER_ORIGINS)('covers the whole area from the map border at $x, $y', (origin) => {
    const polygon = getVisibilityPolygon(origin, { bounds: BOUNDS, walls: [] });

    expect(getArea(polygon)).toBeCloseTo(SIZE * SIZE, 3);
  });

  it('cuts the shadow of a wall', () => {
    const walls = [createWall([12, 0], [12, SIZE])];

    const polygon = getVisibilityPolygon(ORIGIN, { bounds: BOUNDS, walls });

    expect(getArea(polygon)).toBeCloseTo(12 * SIZE, 3);
  });

  it('stays inside a closed room', () => {
    const corners = [[8, 8], [13, 8], [13, 13], [8, 13], [8, 8]] as [number, number][];
    const walls = corners.slice(1).map((corner, index) => createWall(corners[index] ?? corner, corner));

    const polygon = getVisibilityPolygon(ORIGIN, { bounds: BOUNDS, walls });

    expect(getArea(polygon)).toBeCloseTo(25, 3);
  });

  it('keeps only the points where the outline turns', () => {
    const walls = [createWall([12, 0], [12, SIZE]), createWall([12, 4], [12, 9]), createWall([5, 0], [9, 0])];

    const polygon = getVisibilityPolygon(ORIGIN, { bounds: BOUNDS, walls });

    expect(polygon).toHaveLength(4);
  });

  it('finds the corner where two walls cross', () => {
    const walls = [createWall([12, 0], [12, SIZE]), createWall([0, 12], [SIZE, 12])];

    const polygon = getVisibilityPolygon(ORIGIN, { bounds: BOUNDS, walls });

    expect(getArea(polygon)).toBeCloseTo(144, 3);
  });

  describe.each([ORIGIN, ...BORDER_ORIGINS])('from $x, $y', (origin) => {
    it.each(SEEDS)('agrees with the line of sight used by the server, map %i', (seed) => {
      const random = createRandom(seed * 7919);
      const walls = createRandomWalls(random);
      const points = Array.from({ length: 500 }, () => ({ x: random() * SIZE, y: random() * SIZE }));

      const polygon = getVisibilityPolygon(origin, { bounds: BOUNDS, walls });

      const disagreements = points
        .filter((point) => isFarFromEdges({ from: origin, to: point }, walls))
        .filter((point) => isInsidePolygon(point, polygon) !== isPathClear({ from: origin, to: point }, walls));
      expect(disagreements).toEqual([]);
    });
  });
});
