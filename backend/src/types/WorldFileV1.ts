import type { StoredParticipant } from './StoredParticipant.js';

export type WorldFileV1 = {
  schemaVersion: 1;
  participants: Omit<StoredParticipant, 'color'>[];
};
