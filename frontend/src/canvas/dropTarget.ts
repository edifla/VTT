import { isInsideGrid, isMovementBlocked, isObstructionVisible, snapToGrid } from '@vtt/geometry';
import type { Point } from '@vtt/geometry';
import type { DropMarker } from '../types/DropMarker';
import type { MapInput } from '../types/MapInput';
import type { VisibleToken } from '../types/VisibleToken';

export function canMoveToken({ isMine }: VisibleToken, isGm: boolean): boolean {
  return isGm || isMine;
}

export function findTokenAt(point: Point, tokens: readonly VisibleToken[]): VisibleToken | undefined {
  const { column, row } = snapToGrid(point);
  return tokens.findLast(({ position }) => position.column === column && position.row === row);
}

export function createDropMarker(point: Point, token: VisibleToken, input: MapInput): DropMarker | null {
  const { scene, lights, isGm } = input;
  const square = snapToGrid(point);
  if (!isInsideGrid(square, scene)) return null;
  const isBlocked =
    !isGm &&
    isMovementBlocked(token.position, square, scene.walls) &&
    isObstructionVisible(token.position, square, { lights, walls: scene.walls });
  return { square, isBlocked };
}
