import { expect, it, vi } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';

it('ends the sessions of the player before it stores the new password', async () => {
  const world = createMemoryWorld([GM, ANA]);
  const { players, sessions } = createServices(world);
  sessions.start({ participantId: 'ana', previousToken: undefined });
  const storePassword = vi.spyOn(world.participants, 'set');
  const endSessions = vi.spyOn(world.sessions, 'set');

  await players.update('ana', { password: 'tocha' });

  expect(endSessions).toHaveBeenCalledBefore(storePassword);
  expect(world.sessions.get().sessions).toEqual([]);
});
