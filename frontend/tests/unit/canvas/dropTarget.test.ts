import { describe, expect, it } from 'vitest';
import { createDropMarker, findTokenAt } from '../../../src/canvas/dropTarget';
import { GOBLIN, SCENE, TORCH, WARRIOR } from '../../support/scene';

const INPUT = { scene: SCENE, tokens: [], lights: [TORCH], isGm: false, isLost: false, selectedId: null, margins: { left: 0, right: 0 } };
const ON_LIT_SIDE = { ...WARRIOR, position: { column: 11, row: 4 } };
const ACROSS_TO_THE_LEFT = { x: 8.5, y: 4.5 };

describe('createDropMarker', () => {
  it('marks a square behind a wall that the player sees', () => {
    const marker = createDropMarker(ACROSS_TO_THE_LEFT, ON_LIT_SIDE, INPUT);

    expect(marker).toEqual({ square: { column: 8, row: 4 }, isBlocked: true });
  });

  it.each([
    { name: 'the wall is in the dark', token: WARRIOR, point: { x: 12.5, y: 4.5 }, input: INPUT },
    { name: 'the torch is out', token: ON_LIT_SIDE, point: ACROSS_TO_THE_LEFT, input: { ...INPUT, lights: [{ ...TORCH, isLit: false }] } },
    { name: 'the GM moves', token: ON_LIT_SIDE, point: ACROSS_TO_THE_LEFT, input: { ...INPUT, isGm: true } },
  ])('does not mark the square as blocked when $name', ({ token, point, input }) => {
    expect(createDropMarker(point, token, input)?.isBlocked).toBe(false);
  });

  it('has no mark outside the map', () => {
    expect(createDropMarker({ x: 20.1, y: 4.5 }, WARRIOR, INPUT)).toBeNull();
  });
});

describe('findTokenAt', () => {
  it('finds the token on top when two share the square', () => {
    const above = { ...GOBLIN, position: WARRIOR.position };

    expect(findTokenAt({ x: 7.1, y: 4.9 }, [WARRIOR, above])?.id).toBe('goblin');
    expect(findTokenAt({ x: 8.1, y: 4.9 }, [WARRIOR, above])).toBeUndefined();
  });
});
