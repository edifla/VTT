import { Container, Graphics } from 'pixi.js';
import { getVisibilityPolygon } from '@vtt/geometry';
import type { Bounds, LightSource, Point, Segment, SightArea } from '@vtt/geometry';
import { SQUARE_SIZE, toPixels } from './scale';

const FULL_LIGHT = 0xffffff;
const DIM_LIGHT = 0x808080;

function getReach({ position, dimRadius }: LightSource): Bounds {
  return {
    topLeft: { x: position.x - dimRadius, y: position.y - dimRadius },
    bottomRight: { x: position.x + dimRadius, y: position.y + dimRadius },
  };
}

function isNearby({ from, to }: Segment, { topLeft, bottomRight }: Bounds): boolean {
  const isBeside = Math.max(from.x, to.x) < topLeft.x || Math.min(from.x, to.x) > bottomRight.x;
  const isAboveOrBelow = Math.max(from.y, to.y) < topLeft.y || Math.min(from.y, to.y) > bottomRight.y;
  return !isBeside && !isAboveOrBelow;
}

export function createSightShape(origin: Point, area: SightArea): Graphics {
  return new Graphics().poly(toPixels(getVisibilityPolygon(origin, area))).fill(FULL_LIGHT);
}

export function createLightShape(light: LightSource, walls: readonly Segment[]): Container {
  const bounds = getReach(light);
  const reach = createSightShape(light.position, { bounds, walls: walls.filter((wall) => isNearby(wall, bounds)) });
  const x = light.position.x * SQUARE_SIZE;
  const y = light.position.y * SQUARE_SIZE;
  const glow = new Graphics()
    .circle(x, y, light.dimRadius * SQUARE_SIZE)
    .fill(DIM_LIGHT)
    .circle(x, y, light.brightRadius * SQUARE_SIZE)
    .fill(FULL_LIGHT);
  glow.blendMode = 'max';
  glow.mask = reach;
  return new Container({ children: [reach, glow] });
}
