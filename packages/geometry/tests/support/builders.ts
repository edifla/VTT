import type { LightSource, Point, Segment } from '../../src/index.js';

export function createWall(from: [number, number], to: [number, number]): Segment {
  return { from: { x: from[0], y: from[1] }, to: { x: to[0], y: to[1] } };
}

export function createTorch(changes: Partial<LightSource> = {}): LightSource {
  return { position: { x: 0.5, y: 0.5 }, brightRadius: 4, dimRadius: 8, isLit: true, ...changes };
}

export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48_271) % 2_147_483_647;
    return state / 2_147_483_647;
  };
}

export function isInsidePolygon(point: Point, polygon: readonly Point[]): boolean {
  return polygon.reduce((isInside, a, index) => {
    const b = polygon.at(index - 1) ?? a;
    const isCrossed = a.y > point.y !== b.y > point.y;
    return isCrossed && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x ? !isInside : isInside;
  }, false);
}

export function getArea(polygon: readonly Point[]): number {
  const twice = polygon.reduce((sum, a, index) => {
    const b = polygon.at(index - 1) ?? a;
    return sum + b.x * a.y - a.x * b.y;
  }, 0);
  return Math.abs(twice) / 2;
}
