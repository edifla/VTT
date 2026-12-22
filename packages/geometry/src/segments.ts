import type { Point } from './types/Point.js';
import type { Segment } from './types/Segment.js';
import { cross, subtract, TOLERANCE } from './vectors.js';

function getSide({ from, to }: Segment, point: Point): number {
  const area = cross(subtract(to, from), subtract(point, from));
  return Math.abs(area) <= TOLERANCE ? 0 : Math.sign(area);
}

function isBetween(value: number, a: number, b: number): boolean {
  return value >= Math.min(a, b) - TOLERANCE && value <= Math.max(a, b) + TOLERANCE;
}

export function isOnSegment(segment: Segment, point: Point): boolean {
  if (getSide(segment, point) !== 0) return false;
  const { from, to } = segment;
  return isBetween(point.x, from.x, to.x) && isBetween(point.y, from.y, to.y);
}

function areOnOppositeSides(segment: Segment, { from, to }: Segment): boolean {
  return getSide(segment, from) * getSide(segment, to) < 0;
}

export function doSegmentsTouch(a: Segment, b: Segment): boolean {
  if (areOnOppositeSides(a, b) && areOnOppositeSides(b, a)) return true;
  if (isOnSegment(a, b.from) || isOnSegment(a, b.to)) return true;
  return isOnSegment(b, a.from) || isOnSegment(b, a.to);
}

export function isPathClear(path: Segment, walls: readonly Segment[]): boolean {
  return !walls.some((wall) => doSegmentsTouch(path, wall));
}
