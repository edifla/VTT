import { describe, expect, it } from 'vitest';
import { describeView } from '../../../src/services/sceneView.js';
import type { Actor } from '../../../src/types/Actor.js';
import type { World } from '../../../src/types/World.js';
import { ANA_ACTOR, createTableWorld, GM_ACTOR, IN_SIGHT_OF_GOBLIN } from '../../support/scene.js';

function listIds(world: World, actor: Actor): string[] {
  return describeView(world, actor).tokens.map(({ id }) => id);
}

function showGoblinTo(world: World): void {
  const tokens = world.scene.get().tokens.map((token) =>
    (token.id === 'warrior' ? { ...token, position: IN_SIGHT_OF_GOBLIN } : token));
  world.scene.set({ ...world.scene.get(), tokens });
}

describe('describeView', () => {
  it('hides from the player a token behind the wall', () => {
    const view = describeView(createTableWorld(), ANA_ACTOR);

    expect(view.tokens).toEqual([
      {
        id: 'warrior', name: 'Guerreira', imageUrl: '/world-assets/warrior.svg', position: { column: 7, row: 4 }, isMine: true,
      },
    ]);
  });

  it('shows a lit token when the player walks around the wall, without its owner', () => {
    const world = createTableWorld();
    showGoblinTo(world);

    const goblin = describeView(world, ANA_ACTOR).tokens.find(({ id }) => id === 'goblin');

    expect(goblin).toMatchObject({ isMine: false });
    expect(goblin).not.toHaveProperty('ownerId');
  });

  it('hides a token in the dark, and keeps the own token visible', () => {
    const world = createTableWorld();
    showGoblinTo(world);
    world.scene.set({ ...world.scene.get(), lights: world.scene.get().lights.map((light) => ({ ...light, isLit: false })) });

    expect(listIds(world, ANA_ACTOR)).toEqual(['warrior']);
  });

  it('does not lend the sight of one player to another', () => {
    const world = createTableWorld({ warrior: 'bia' });
    showGoblinTo(world);

    expect(listIds(world, ANA_ACTOR)).toEqual([]);
  });

  it('shows everything to the GM, with the owners', () => {
    const view = describeView(createTableWorld(), GM_ACTOR);

    expect(view.tokens).toMatchObject([
      { id: 'warrior', ownerId: 'ana', isMine: false }, { id: 'goblin', ownerId: null, isMine: false },
    ]);
  });
});
