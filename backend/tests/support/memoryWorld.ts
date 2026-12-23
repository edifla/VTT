import { EXAMPLE_SCENE, NO_SESSIONS } from '../../src/data/exampleWorld.js';
import type { StoredDocument } from '../../src/types/StoredDocument.js';
import type { StoredParticipant } from '../../src/types/StoredParticipant.js';
import type { World } from '../../src/types/World.js';

function createMemoryDocument<T extends object>(initial: T): StoredDocument<T> {
  let value = initial;
  return {
    get: () => value,
    set: (next) => { value = next; },
    flush: () => Promise.resolve(),
  };
}

export function createMemoryWorld(participants: StoredParticipant[] = []): World {
  return {
    participants: createMemoryDocument({ schemaVersion: 1, participants }),
    scene: createMemoryDocument(EXAMPLE_SCENE),
    sessions: createMemoryDocument(NO_SESSIONS),
  };
}
