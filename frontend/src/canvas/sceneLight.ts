import { getSquareCenter } from '@vtt/geometry';
import type { GridSize, Point, SightArea } from '@vtt/geometry';
import type { Light, SceneInfo } from '@vtt/shared';
import type { VisibleToken } from '../types/VisibleToken';

function getSceneBounds({ columns, rows }: GridSize): SightArea['bounds'] {
  return { topLeft: { x: 0, y: 0 }, bottomRight: { x: columns, y: rows } };
}

export function getSightArea(scene: SceneInfo): SightArea {
  return { bounds: getSceneBounds(scene), walls: scene.walls };
}

export function getViewers(tokens: readonly VisibleToken[]): Point[] {
  return tokens.filter(({ isMine }) => isMine).map(({ position }) => getSquareCenter(position));
}

export function areLightsEqual(a: readonly Light[], b: readonly Light[] | undefined): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
