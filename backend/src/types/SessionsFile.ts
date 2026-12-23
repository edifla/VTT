import type { StoredSession } from './StoredSession.js';

export type SessionsFile = {
  schemaVersion: 1;
  sessions: StoredSession[];
};
