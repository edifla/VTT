import { getSquareCenter } from '@vtt/geometry';
import type { GridPosition, GridSize, Point } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { FreeArea } from '../types/FreeArea';
import type { MapMargins } from '../types/MapMargins';
import type { ScreenSize } from '../types/ScreenSize';
import { SQUARE_SIZE } from './scale';

const SMALLEST_ZOOM = 0.1;
const LARGEST_ZOOM = 3;
const HALF = 0.5;
const TOLERANCE = 1;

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

export function isSquareInside({ x, y, zoom }: Camera, { column, row }: GridPosition, area: FreeArea): boolean {
  const left = (column * SQUARE_SIZE - x) * zoom - area.x + TOLERANCE;
  const top = (row * SQUARE_SIZE - y) * zoom - area.y + TOLERANCE;
  const size = SQUARE_SIZE * zoom - TOLERANCE - TOLERANCE;
  return left >= 0 && top >= 0 && left + size <= area.width && top + size <= area.height;
}

export function centerCameraOn({ zoom }: Camera, position: GridPosition, area: FreeArea): Camera {
  const square = getSquareCenter(position);
  const center = getCenter(area);
  return { x: square.x * SQUARE_SIZE - center.x / zoom, y: square.y * SQUARE_SIZE - center.y / zoom, zoom };
}

export function toSceneUnits({ x, y, zoom }: Camera, point: Point): Point {
  return { x: (x + point.x / zoom) / SQUARE_SIZE, y: (y + point.y / zoom) / SQUARE_SIZE };
}
