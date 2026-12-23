import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { World } from '../types/World.js';

export function listParticipants({ participants }: World): readonly StoredParticipant[] {
  return participants.get().participants;
}

export function findParticipant(world: World, id: string): StoredParticipant | undefined {
  return listParticipants(world).find((participant) => participant.id === id);
}

export function addParticipant(world: World, participant: StoredParticipant): void {
  world.participants.set({ ...world.participants.get(), participants: [...listParticipants(world), participant] });
}
