import { describe, expect, it } from 'vitest';
import { moveToken } from '../../../src/services/movementService.js';
import {
  ANA_ACTOR, BEHIND_THE_WALL, createTableWorld, getPosition, GM_ACTOR, IN_SIGHT_OF_GOBLIN,
} from '../../support/scene.js';

const START = { column: 7, row: 4 };

function createMove(tokenId: string, position: { column: number; row: number }) {
  return { type: 'token.move', commandId: 'c1', tokenId, position } as const;
}

describe('moveToken', () => {
  it('moves the token of the player', () => {
    const world = createTableWorld();

    const reason = moveToken({ world, actor: ANA_ACTOR, message: createMove('warrior', IN_SIGHT_OF_GOBLIN) });

    expect(reason).toBeNull();
    expect(getPosition(world, 'warrior')).toEqual(IN_SIGHT_OF_GOBLIN);
  });

  it.each([
    { reason: 'BLOCKED', where: 'through a wall', position: BEHIND_THE_WALL },
    { reason: 'BLOCKED', where: 'by the tip of a wall', position: { column: 12, row: 1 } },
    { reason: 'OUT_OF_BOUNDS', where: 'after the last column', position: { column: 20, row: 4 } },
    { reason: 'OUT_OF_BOUNDS', where: 'above the first row', position: { column: 7, row: -1 } },
    { reason: 'OUT_OF_BOUNDS', where: 'nowhere', position: { column: NaN, row: 4 } },
  ])('does not leave the place when the player moves $where', ({ reason, position }) => {
    const world = createTableWorld();

    const result = moveToken({ world, actor: ANA_ACTOR, message: createMove('warrior', position) });

    expect(result).toBe(reason);
    expect(getPosition(world, 'warrior')).toEqual(START);
  });

  it('refuses a token that the player sees but does not own', () => {
    const world = createTableWorld();
    moveToken({ world, actor: ANA_ACTOR, message: createMove('warrior', IN_SIGHT_OF_GOBLIN) });

    const reason = moveToken({ world, actor: ANA_ACTOR, message: createMove('goblin', { column: 13, row: 4 }) });

    expect(reason).toBe('FORBIDDEN');
    expect(getPosition(world, 'goblin')).toEqual({ column: 12, row: 4 });
  });

  it.each([{ column: 13, row: 4 }, { column: 99, row: 99 }])(
    'answers about a hidden token as if it did not exist, for %o',
    (position) => {
      const world = createTableWorld();

      const reasons = ['goblin', 'nothing'].map((id) =>
        moveToken({ world, actor: ANA_ACTOR, message: createMove(id, position) }));

      expect(reasons).toEqual(['NOT_AVAILABLE', 'NOT_AVAILABLE']);
    },
  );

  it('lets the GM move any token through a wall, but not out of the map', () => {
    const world = createTableWorld();

    const through = moveToken({ world, actor: GM_ACTOR, message: createMove('warrior', BEHIND_THE_WALL) });
    const outside = moveToken({ world, actor: GM_ACTOR, message: createMove('warrior', { column: 0, row: 15 }) });

    expect([through, outside]).toEqual([null, 'OUT_OF_BOUNDS']);
    expect(getPosition(world, 'warrior')).toEqual(BEHIND_THE_WALL);
  });
});
