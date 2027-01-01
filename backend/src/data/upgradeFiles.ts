import type { SceneFile } from '../types/SceneFile.js';
import type { SceneFileV1 } from '../types/SceneFileV1.js';
import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { WorldFile } from '../types/WorldFile.js';
import type { WorldFileV1 } from '../types/WorldFileV1.js';
import { chooseColor } from './participantColor.js';
import { SCENE_VERSION, WORLD_VERSION } from './schemaVersion.js';

const METERS_PER_SQUARE_BEFORE_V2 = 1.5;

export function upgradeWorld({ participants }: WorldFileV1): WorldFile {
  const colored = participants.reduce<StoredParticipant[]>(
    (previous, participant) => [...previous, { ...participant, color: chooseColor(participant.role, previous) }],
    [],
  );
  return { schemaVersion: WORLD_VERSION, participants: colored };
}

export function upgradeScene(scene: SceneFileV1): SceneFile {
  return { ...scene, schemaVersion: SCENE_VERSION, metersPerSquare: METERS_PER_SQUARE_BEFORE_V2 };
}
