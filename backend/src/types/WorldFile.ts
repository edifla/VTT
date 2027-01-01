import type { WORLD_VERSION } from '../data/schemaVersion.js';
import type { StoredParticipant } from './StoredParticipant.js';

export type WorldFile = {
  schemaVersion: typeof WORLD_VERSION;
  participants: StoredParticipant[];
};
