import { getSquareCenter } from './grid.js';
import { getLightLevel } from './light.js';
import { getCrossing } from './rays.js';
import { doSegmentsTouch, isOnSegment } from './segments.js';
import type { GridPosition } from './types/GridPosition.js';
import type { Point } from './types/Point.js';
import type { Segment } from './types/Segment.js';
import type { Surroundings } from './types/Surroundings.js';
import { getDistance, moveAlong, subtract } from './vectors.js';

const STEP_BACK = 0.05;

function getContacts(path: Segment, wall: Segment): Point[] {
  if (!doSegmentsTouch(path, wall)) return [];
  const ends = [wall.from, wall.to].filter((end) => isOnSegment(path, end));
  const crossing = getCrossing(path, wall);
  return crossing ? [crossing, ...ends] : ends;
}

export function isObstructionVisible(from: GridPosition, to: GridPosition, surroundings: Surroundings): boolean {
  const path = { from: getSquareCenter(from), to: getSquareCenter(to) };
  const contacts = surroundings.walls.flatMap((wall) => getContacts(path, wall));
  if (contacts.length === 0) return false;
  const distance = Math.min(...contacts.map((contact) => getDistance(path.from, contact)));
  const length = getDistance(path.from, path.to);
  const reached = Math.max(distance - STEP_BACK, 0) / length;
  return getLightLevel(moveAlong(path.from, subtract(path.to, path.from), reached), surroundings) !== 'dark';
}
