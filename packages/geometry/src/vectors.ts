import type { Point } from './types/Point.js';

export const TOLERANCE = 1e-9;

export function subtract(a: Point, b: Point): Point {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function cross(a: Point, b: Point): number {
  return a.x * b.y - a.y * b.x;
}

export function getDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function moveAlong(origin: Point, direction: Point, amount: number): Point {
  return { x: origin.x + direction.x * amount, y: origin.y + direction.y * amount };
}
