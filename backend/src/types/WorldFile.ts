import type { StoredParticipant } from './StoredParticipant.js';

export type WorldFile = {
  schemaVersion: 1;
  participants: StoredParticipant[];
};
