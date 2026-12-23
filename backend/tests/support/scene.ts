import { EXAMPLE_SCENE } from '../../src/data/exampleWorld.js';
import type { StoredParticipant } from '../../src/types/StoredParticipant.js';
import type { World } from '../../src/types/World.js';
import { createMemoryWorld } from './memoryWorld.js';
import { ANA, GM } from './participants.js';

export const ANA_ACTOR = { participantId: 'ana', isGm: false };
export const GM_ACTOR = { participantId: 'gm', isGm: true };
export const IN_SIGHT_OF_GOBLIN = { column: 7, row: 1 };
export const BEHIND_THE_WALL = { column: 11, row: 4 };

export function createTableWorld(owners: Record<string, string> = { warrior: 'ana' }, others: StoredParticipant[] = []): World {
  const world = createMemoryWorld([GM, ANA, ...others]);
  const tokens = EXAMPLE_SCENE.tokens.map((token) => ({ ...token, ownerId: owners[token.id] ?? null }));
  world.scene.set({ ...EXAMPLE_SCENE, tokens });
  return world;
}

export function getPosition(world: World, id: string): object | undefined {
  return world.scene.get().tokens.find((token) => token.id === id)?.position;
}
