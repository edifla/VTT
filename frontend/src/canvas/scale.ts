import { Matrix } from 'pixi.js';
import type { Point } from '@vtt/geometry';
import type { Camera } from '../types/Camera';

export const SQUARE_SIZE = 80;

export function toPixels(points: readonly Point[]): Point[] {
  return points.map(({ x, y }) => ({ x: x * SQUARE_SIZE, y: y * SQUARE_SIZE }));
}

export function getCameraTransform({ x, y, zoom }: Camera, resolution = 1): Matrix {
  const scale = zoom * resolution;
  return new Matrix(scale, 0, 0, scale, -x * scale, -y * scale);
}
