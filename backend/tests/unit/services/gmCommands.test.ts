import { describe, expect, it } from 'vitest';
import { CommandService } from '../../../src/services/commandService.js';
import type { World } from '../../../src/types/World.js';
import { ANA_ACTOR, createTableWorld, GM_ACTOR } from '../../support/scene.js';

const ASSIGN = { type: 'token.assign', commandId: 'c1', tokenId: 'goblin', ownerId: 'ana' } as const;
const TOGGLE = { type: 'light.toggle', commandId: 'c1', lightId: 'torch', isLit: false } as const;

function getOwners(world: World): (string | null)[] {
  return world.scene.get().tokens.map(({ ownerId }) => ownerId);
}

describe('commands of the GM', () => {
  it('gives a token to a player and takes it back', () => {
    const world = createTableWorld();
    const commands = new CommandService(world);

    const given = commands.execute(GM_ACTOR, ASSIGN);
    const owners = getOwners(world);
    const taken = commands.execute(GM_ACTOR, { ...ASSIGN, ownerId: null });

    expect([given, taken]).toEqual([null, null]);
    expect([owners, getOwners(world)]).toEqual([['ana', 'ana'], ['ana', null]]);
  });

  it.each([{ tokenId: 'nothing' }, { ownerId: 'nobody' }, { ownerId: 'gm' }])('refuses to assign with %o', (change) => {
    const world = createTableWorld();

    const reason = new CommandService(world).execute(GM_ACTOR, { ...ASSIGN, ...change });

    expect(reason).toBe('NOT_AVAILABLE');
    expect(getOwners(world)).toEqual(['ana', null]);
  });

  it('puts the torch out', () => {
    const world = createTableWorld();
    const commands = new CommandService(world);

    const reasons = [commands.execute(GM_ACTOR, TOGGLE), commands.execute(GM_ACTOR, { ...TOGGLE, lightId: 'sun' })];

    expect(reasons).toEqual([null, 'NOT_AVAILABLE']);
    expect(world.scene.get().lights).toMatchObject([{ id: 'torch', isLit: false }]);
  });

  it.each([ASSIGN, { ...ASSIGN, tokenId: 'nothing' }, TOGGLE, { ...TOGGLE, lightId: 'sun' }])(
    'forbids a player, without telling whether the item exists: %o',
    (message) => {
      const world = createTableWorld();
      const before = world.scene.get();

      const reason = new CommandService(world).execute(ANA_ACTOR, message);

      expect(reason).toBe('FORBIDDEN');
      expect(world.scene.get()).toBe(before);
    },
  );
});
