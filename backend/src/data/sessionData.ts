import type { StoredSession } from '../types/StoredSession.js';
import type { World } from '../types/World.js';

export function listSessions({ sessions }: World): readonly StoredSession[] {
  return sessions.get().sessions;
}

export function saveSessions({ sessions }: World, kept: StoredSession[]): void {
  sessions.set({ ...sessions.get(), sessions: kept });
}

export async function flushSessions({ sessions }: World): Promise<void> {
  await sessions.flush();
}
