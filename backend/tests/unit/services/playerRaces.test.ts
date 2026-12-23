import { describe, expect, it } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';

describe('player changes at the same time', () => {
  it('creates a single player when two requests use the same name', async () => {
    const world = createMemoryWorld([GM]);
    const { players } = createServices(world);

    const results = await Promise.allSettled(['Bia', 'bia'].map((name) => players.create({ name, password: 'tocha' })));

    expect(results.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(world.participants.get().participants).toHaveLength(2);
  });

  it('does not take a name that was used while the password was being prepared', async () => {
    const world = createMemoryWorld([GM, ANA]);
    const { players } = createServices(world);
    const update = players.update('ana', { name: 'Bia', password: 'tocha' });

    await players.create({ name: 'Bia' });

    await expect(update).rejects.toThrow('NAME_TAKEN');
    expect(world.participants.get().participants).toContainEqual(ANA);
  });

  it('does not bring back a player who was removed while the password was being prepared', async () => {
    const world = createMemoryWorld([GM, ANA]);
    const { players } = createServices(world);
    const update = players.update('ana', { password: 'tocha' });

    players.remove('ana');

    await expect(update).rejects.toThrow('PLAYER_NOT_FOUND');
    expect(world.participants.get().participants).toEqual([GM]);
  });

  it('keeps a rename made while the password was being prepared', async () => {
    const { players } = createServices(createMemoryWorld([GM, ANA]));
    const update = players.update('ana', { password: 'tocha' });

    await players.update('ana', { name: 'Aninha' });

    await expect(update).resolves.toMatchObject({ name: 'Aninha', hasPassword: true });
  });
});
