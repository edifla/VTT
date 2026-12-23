import type { GridSize, Point } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { ScreenSize } from '../types/ScreenSize';
import { SQUARE_SIZE } from './scale';

const SMALLEST_ZOOM = 0.1;
const LARGEST_ZOOM = 3;
const HALF = 0.5;

export function fitCamera({ columns, rows }: GridSize, { width, height }: ScreenSize): Camera {
  const mapWidth = columns * SQUARE_SIZE;
  const mapHeight = rows * SQUARE_SIZE;
  const zoom = Math.min(width / mapWidth, height / mapHeight, LARGEST_ZOOM);
  return { x: (mapWidth - width / zoom) * HALF, y: (mapHeight - height / zoom) * HALF, zoom };
}

export function moveCameraBy({ x, y, zoom }: Camera, movement: Point): Camera {
  return { x: x - movement.x / zoom, y: y - movement.y / zoom, zoom };
}

export function zoomCameraAt({ x, y, zoom }: Camera, center: Point, factor: number): Camera {
  const changed = Math.min(Math.max(zoom * factor, SMALLEST_ZOOM), LARGEST_ZOOM);
  const offset = 1 / zoom - 1 / changed;
  return { x: x + center.x * offset, y: y + center.y * offset, zoom: changed };
}

export function toSceneUnits({ x, y, zoom }: Camera, point: Point): Point {
  return { x: (x + point.x / zoom) / SQUARE_SIZE, y: (y + point.y / zoom) / SQUARE_SIZE };
}
