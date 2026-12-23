import type { StoredParticipant } from '../../src/types/StoredParticipant.js';

export const GM: StoredParticipant = { id: 'gm', name: 'Mestre', role: 'gm', passwordHash: 'hash' };
export const ANA: StoredParticipant = { id: 'ana', name: 'Ana', role: 'player', passwordHash: null };
