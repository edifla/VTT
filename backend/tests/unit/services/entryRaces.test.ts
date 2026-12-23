import { describe, expect, it } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import { hashPassword } from '../../../src/services/passwordService.js';
import { createConnection } from '../../support/connections.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';

const LOGIN = { participantId: 'ana', password: 'errada', address: '10.0.0.1', currentToken: undefined };

describe('requests at the same time', () => {
  it('counts simultaneous attempts before checking any password', async () => {
    const { entry } = createServices(createMemoryWorld([{ ...ANA, passwordHash: await hashPassword('tocha') }]));

    const results = await Promise.allSettled(Array.from({ length: 8 }, () => entry.login(LOGIN)));

    const codes = results.map((result) => result.status === 'rejected' && String(result.reason));
    expect(codes.filter((code) => code === 'Error: INVALID_CREDENTIALS')).toHaveLength(5);
    expect(codes.filter((code) => code === 'Error: TOO_MANY_ATTEMPTS')).toHaveLength(3);
  });

  it.each([
    { change: 'removed', participants: [GM] },
    { change: 'given another password', participants: [GM, { ...ANA, passwordHash: 'new' }] },
  ])('refuses a player $change while the password was being checked', async ({ participants }) => {
    const world = createMemoryWorld([GM, { ...ANA, passwordHash: await hashPassword('tocha') }]);
    const login = createServices(world).entry.login({ ...LOGIN, password: 'tocha' });

    world.participants.set({ schemaVersion: 1, participants });

    await expect(login).rejects.toThrow('INVALID_CREDENTIALS');
    expect(world.sessions.get().sessions).toEqual([]);
  });

  it('refuses a player who connected elsewhere while the password was being checked', async () => {
    const services = createServices(createMemoryWorld([{ ...ANA, passwordHash: await hashPassword('tocha') }]));
    const login = services.entry.login({ ...LOGIN, password: 'tocha' });

    services.presence.connect(createConnection('ana'));

    await expect(login).rejects.toThrow('PLAYER_IN_USE');
  });

  it('creates a single GM when the code is used twice', async () => {
    const world = createMemoryWorld();
    const { setup } = createServices(world);
    const attempt = { code: setup.code, password: 'tocha acesa', address: '127.0.0.1', currentToken: undefined };

    const results = await Promise.allSettled([setup.createGm(attempt), setup.createGm(attempt)]);

    expect(results.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(world.participants.get().participants).toHaveLength(1);
  });
});
