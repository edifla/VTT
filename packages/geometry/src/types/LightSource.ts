import type { Point } from './Point.js';

export type LightSource = {
  position: Point;
  brightRadius: number;
  dimRadius: number;
  isLit: boolean;
};
