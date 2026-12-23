import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import { hashPassword } from '../../../src/services/passwordService.js';
import type { Services } from '../../../src/types/Services.js';
import type { StoredParticipant } from '../../../src/types/StoredParticipant.js';
import type { World } from '../../../src/types/World.js';
import { createConnection } from '../../support/connections.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';

const LOGIN = { participantId: 'ana', password: 'antiga', address: '10.0.0.1', currentToken: undefined };

describe('password change while the end of the sessions is being saved', () => {
  let ana: StoredParticipant;
  let world: World;
  let services: Services;
  const duringSave = (action: () => Promise<void> | void) =>
    vi.spyOn(world.sessions, 'flush').mockImplementationOnce(async () => { await action(); });

  beforeEach(async () => {
    ana = { ...ANA, passwordHash: await hashPassword('antiga') };
    world = createMemoryWorld([GM, ana]);
    services = createServices(world);
  });

  it('ends the session of someone who entered with the old password', async () => {
    const connection = createConnection('ana');
    duringSave(async () => {
      connection.token = (await services.entry.login(LOGIN)).token;
      services.presence.connect(connection);
    });

    await services.players.update('ana', { password: 'nova' });

    expect(connection.token).toBeDefined();
    expect(connection.endings).toBe(1);
    expect(world.sessions.get().sessions).toEqual([]);
  });

  it('does not bring back a player who was removed', async () => {
    duringSave(() => { services.players.remove('ana'); });

    const update = services.players.update('ana', { password: 'nova' });

    await expect(update).rejects.toThrow('PLAYER_NOT_FOUND');
    expect(world.participants.get().participants).toEqual([GM]);
  });

  it('does not take a name that was used', async () => {
    duringSave(async () => { await services.players.create({ name: 'Bia' }); });

    const update = services.players.update('ana', { name: 'Bia', password: 'nova' });

    await expect(update).rejects.toThrow('NAME_TAKEN');
    expect(world.participants.get().participants).toContainEqual(ana);
  });

  it('keeps the old password when the save fails', async () => {
    duringSave(() => Promise.reject(new Error('disk full')));

    const update = services.players.update('ana', { name: 'Bia', password: 'nova' });

    await expect(update).rejects.toThrow('disk full');
    expect(world.participants.get().participants).toEqual([GM, ana]);
  });
});
