import type { World } from '../types/World.js';

export function removeLostReferences({ participants, scene, sessions }: World): void {
  const known = new Set(participants.get().participants.map(({ id }) => id));
  const { tokens } = scene.get();
  if (tokens.some(({ ownerId }) => ownerId !== null && !known.has(ownerId))) {
    const kept = tokens.map((token) => (known.has(token.ownerId ?? '') ? token : { ...token, ownerId: null }));
    scene.set({ ...scene.get(), tokens: kept });
  }
  const valid = sessions.get().sessions.filter(({ participantId }) => known.has(participantId));
  if (valid.length < sessions.get().sessions.length) sessions.set({ ...sessions.get(), sessions: valid });
}
