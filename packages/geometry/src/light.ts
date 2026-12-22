import { isPathClear } from './segments.js';
import type { LightLevel } from './types/LightLevel.js';
import type { LightSource } from './types/LightSource.js';
import type { Point } from './types/Point.js';
import type { Surroundings } from './types/Surroundings.js';
import { getDistance, TOLERANCE } from './vectors.js';

function isWithinReach(from: Point, to: Point, radius: number): boolean {
  return radius > 0 && getDistance(from, to) <= radius + TOLERANCE;
}

export function getLightLevel(point: Point, { lights, walls }: Surroundings): LightLevel {
  function isReachedBy({ position, isLit }: LightSource, radius: number): boolean {
    return isLit && isWithinReach(position, point, radius) && isPathClear({ from: position, to: point }, walls);
  }

  if (lights.some((light) => isReachedBy(light, light.brightRadius))) return 'bright';
  if (lights.some((light) => isReachedBy(light, light.dimRadius))) return 'dim';
  return 'dark';
}
