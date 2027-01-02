import type { GridSize, Point } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { FreeArea } from '../types/FreeArea';
import type { MapMargins } from '../types/MapMargins';
import type { ScreenSize } from '../types/ScreenSize';
import { SQUARE_SIZE } from './scale';

const SMALLEST_ZOOM = 0.1;
const LARGEST_ZOOM = 3;
const HALF = 0.5;

export function getFreeArea({ width, height }: ScreenSize, { left, right }: MapMargins): FreeArea {
  const freeWidth = width - left - right;
  return freeWidth > 0 ? { x: left, y: 0, width: freeWidth, height } : { x: 0, y: 0, width, height };
}

export function getCenter({ x, y, width, height }: FreeArea): Point {
  return { x: x + width * HALF, y: y + height * HALF };
}

export function fitCamera({ columns, rows }: GridSize, area: FreeArea): Camera {
  const mapWidth = columns * SQUARE_SIZE;
  const mapHeight = rows * SQUARE_SIZE;
  const zoom = Math.min(area.width / mapWidth, area.height / mapHeight, LARGEST_ZOOM);
  const center = getCenter(area);
  return { x: mapWidth * HALF - center.x / zoom, y: mapHeight * HALF - center.y / zoom, zoom };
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
