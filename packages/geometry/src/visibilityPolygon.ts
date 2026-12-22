import { castRay, getCrossing } from './rays.js';
import { isOnSegment } from './segments.js';
import type { Bounds } from './types/Bounds.js';
import type { Point } from './types/Point.js';
import type { Segment } from './types/Segment.js';
import type { SightArea } from './types/SightArea.js';
import { cross, getDistance, subtract, TOLERANCE } from './vectors.js';

const ANGLE_STEP = 1e-6;
const SMALLEST_TURN = 1e-7;

function getEdges({ topLeft, bottomRight }: Bounds): Segment[] {
  const topRight = { x: bottomRight.x, y: topLeft.y };
  const bottomLeft = { x: topLeft.x, y: bottomRight.y };
  return [
    { from: topLeft, to: topRight },
    { from: topRight, to: bottomRight },
    { from: bottomRight, to: bottomLeft },
    { from: bottomLeft, to: topLeft },
  ];
}

function getCorners(segments: readonly Segment[]): Point[] {
  const ends = segments.flatMap(({ from, to }) => [from, to]);
  const crossings = segments.flatMap((segment, index) =>
    segments.slice(index + 1).map((other) => getCrossing(segment, other)),
  );
  return [...ends, ...crossings.filter((point) => point !== null)];
}

function getAngles(origin: Point, corners: readonly Point[]): number[] {
  const angles = corners.flatMap((corner) => {
    const { x, y } = subtract(corner, origin);
    const angle = Math.atan2(y, x);
    return [angle - ANGLE_STEP, angle, angle + ANGLE_STEP];
  });
  return angles.map((angle) => Math.atan2(Math.sin(angle), Math.cos(angle))).sort((a, b) => a - b);
}

function removeRepeated(points: readonly Point[]): Point[] {
  return points.filter((point, index) => {
    const previous = points.at(index - 1);
    return previous === undefined || getDistance(previous, point) > TOLERANCE;
  });
}

function removeAligned(points: readonly Point[]): Point[] {
  return points.filter((point, index) => {
    const previous = points.at(index - 1) ?? point;
    const next = points.at((index + 1) % points.length) ?? point;
    const turn = cross(subtract(point, previous), subtract(next, point));
    return Math.abs(turn) > SMALLEST_TURN * getDistance(previous, point) * getDistance(point, next);
  });
}

export function getVisibilityPolygon(origin: Point, { bounds, walls }: SightArea): Point[] {
  const edges = getEdges(bounds);
  const obstacles = [...edges.filter((edge) => !isOnSegment(edge, origin)), ...walls];
  const points = getAngles(origin, getCorners([...edges, ...walls])).map(
    (angle) => castRay({ origin, direction: { x: Math.cos(angle), y: Math.sin(angle) } }, obstacles) ?? origin,
  );
  return removeAligned(removeRepeated(points));
}
