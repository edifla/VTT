import { isMovementBlocked, isSquareVisible } from '@vtt/geometry';
import { describe, expect, it } from 'vitest';
import { EXAMPLE_SCENE } from '../../../src/data/exampleWorld.js';

const WARRIOR = { column: 7, row: 4 };
const GOBLIN = { column: 12, row: 4 };
const ABOVE_THE_WALL = { column: 9, row: 1 };

function isGoblinVisibleFrom(viewer: { column: number; row: number }): boolean {
  const { lights, walls } = EXAMPLE_SCENE;
  return isSquareVisible(GOBLIN, { viewers: [viewer], lights, walls });
}

describe('example scene', () => {
  it('starts with a token on each side of the wall', () => {
    expect(EXAMPLE_SCENE.tokens.map(({ position }) => position)).toEqual([WARRIOR, GOBLIN]);
    expect(isMovementBlocked(WARRIOR, GOBLIN, EXAMPLE_SCENE.walls)).toBe(true);
    expect(isGoblinVisibleFrom(WARRIOR)).toBe(false);
  });

  it('reveals the other token to who goes around the wall', () => {
    expect(isMovementBlocked(WARRIOR, ABOVE_THE_WALL, EXAMPLE_SCENE.walls)).toBe(false);
    expect(isGoblinVisibleFrom(ABOVE_THE_WALL)).toBe(true);
  });
});
