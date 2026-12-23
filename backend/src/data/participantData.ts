import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { World } from '../types/World.js';
import { removeLostReferences } from './lostReferences.js';
import { isSameValue } from './uniqueValues.js';

export function listParticipants({ participants }: World): readonly StoredParticipant[] {
  return participants.get().participants;
}

export function findParticipant(world: World, id: string): StoredParticipant | undefined {
  return listParticipants(world).find((participant) => participant.id === id);
}

export function addParticipant(world: World, participant: StoredParticipant): void {
  world.participants.set({ ...world.participants.get(), participants: [...listParticipants(world), participant] });
}

export function isNameTaken(world: World, name: string, ownerId?: string): boolean {
  return listParticipants(world).some((participant) => participant.id !== ownerId && isSameValue(participant.name, name));
}

export function replaceParticipant(world: World, changed: StoredParticipant): void {
  const participants = listParticipants(world).map((current) => (current.id === changed.id ? changed : current));
  world.participants.set({ ...world.participants.get(), participants });
}

export function removeParticipant(world: World, id: string): void {
  const participants = listParticipants(world).filter((participant) => participant.id !== id);
  world.participants.set({ ...world.participants.get(), participants });
  removeLostReferences(world);
}
