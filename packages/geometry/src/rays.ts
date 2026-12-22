import type { Point } from './types/Point.js';
import type { Ray } from './types/Ray.js';
import type { Segment } from './types/Segment.js';
import { cross, moveAlong, subtract, TOLERANCE } from './vectors.js';

function getHitDistance({ origin, direction }: Ray, { from, to }: Segment): number {
  const wall = subtract(to, from);
  const divisor = cross(direction, wall);
  if (Math.abs(divisor) <= TOLERANCE) return Infinity;
  const offset = subtract(from, origin);
  const distance = cross(offset, wall) / divisor;
  const position = cross(offset, direction) / divisor;
  const isHit = distance >= 0 && position >= -TOLERANCE && position <= 1 + TOLERANCE;
  return isHit ? distance : Infinity;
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
