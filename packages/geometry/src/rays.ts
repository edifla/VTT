import type { Point } from './types/Point.js';
import type { Ray } from './types/Ray.js';
import type { Segment } from './types/Segment.js';
import { moveAlong, subtract, TOLERANCE } from './vectors.js';

function getHitDistance({ origin, direction }: Ray, { from, to }: Segment): number {
  const wallX = to.x - from.x;
  const wallY = to.y - from.y;
  const divisor = direction.x * wallY - direction.y * wallX;
  if (Math.abs(divisor) <= TOLERANCE) return Infinity;
  const offsetX = from.x - origin.x;
  const offsetY = from.y - origin.y;
  const distance = (offsetX * wallY - offsetY * wallX) / divisor;
  if (distance < 0) return Infinity;
  const position = (offsetX * direction.y - offsetY * direction.x) / divisor;
  return position >= -TOLERANCE && position <= 1 + TOLERANCE ? distance : Infinity;
}

export function castRay(ray: Ray, segments: readonly Segment[]): Point | null {
  const distance = segments.reduce((nearest, segment) => Math.min(nearest, getHitDistance(ray, segment)), Infinity);
  return Number.isFinite(distance) ? moveAlong(ray.origin, ray.direction, distance) : null;
}

export function getCrossing(a: Segment, b: Segment): Point | null {
  const direction = subtract(a.to, a.from);
  const distance = getHitDistance({ origin: a.from, direction }, b);
  return distance <= 1 ? moveAlong(a.from, direction, distance) : null;
}
