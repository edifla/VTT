import { describe, expect, it } from 'vitest';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createPlayersApp } from '../../support/playersApp.js';
import { login } from '../../support/testApp.js';

const BIA = { ...ANA, id: 'bia', name: 'Bia', color: 'blue', passwordHash: 'hash' } as const;

describe('PATCH /api/players/:id', () => {
  it.each(['Bianca', 'BIA'])('renames a player to %s and keeps the password and the session', async (name) => {
    const world = createMemoryWorld([GM, ANA, BIA]);
    const { request, services } = await createPlayersApp(world);
    const token = services.sessions.start({ participantId: 'bia', previousToken: undefined });

    const response = await request('PATCH', '/bia', { name });

    expect(response.json()).toEqual({ id: 'bia', name, color: 'blue', hasPassword: true, isConnected: false });
    expect(world.participants.get().participants).toEqual([GM, ANA, { ...BIA, name }]);
    expect(services.sessions.find(token)?.id).toBe('bia');
  });

  it('refuses the name of another participant', async () => {
    const world = createMemoryWorld([GM, ANA, BIA]);
    const { request } = await createPlayersApp(world);

    const response = await request('PATCH', '/bia', { name: 'ANA' });

    expect([response.statusCode, response.json()]).toEqual([409, { code: 'NAME_TAKEN' }]);
    expect(world.participants.get().participants).toEqual([GM, ANA, BIA]);
  });

  it('changes the password and ends only the sessions of that player', async () => {
    const { app, request, services } = await createPlayersApp(createMemoryWorld([GM, ANA, BIA]));
    const [ana, bia] = ['ana', 'bia'].map((participantId) =>
      services.sessions.start({ participantId, previousToken: undefined }));

    const response = await request('PATCH', '/bia', { password: 'tocha' });

    expect(response.statusCode).toBe(200);
    expect([services.sessions.find(ana)?.id, services.sessions.find(bia)?.id]).toEqual(['ana', undefined]);
    expect((await login(app, { participantId: 'bia', password: 'tocha' })).statusCode).toBe(200);
  });

  it('removes the password and ends the sessions of the player', async () => {
    const world = createMemoryWorld([GM, BIA]);
    const { request, services } = await createPlayersApp(world);
    const token = services.sessions.start({ participantId: 'bia', previousToken: undefined });

    const response = await request('PATCH', '/bia', { password: null });

    expect(response.json()).toMatchObject({ hasPassword: false });
    expect(world.participants.get().participants).toEqual([GM, { ...BIA, passwordHash: null }]);
    expect(services.sessions.find(token)).toBeUndefined();
  });

  it.each(['PATCH', 'DELETE'] as const)('does not let %s reach the GM or an unknown player', async (method) => {
    const world = createMemoryWorld([GM, ANA]);
    const { request } = await createPlayersApp(world);
    const payload = method === 'PATCH' ? { name: 'Outro', password: null } : undefined;

    const responses = [await request(method, '/gm', payload), await request(method, '/nobody', payload)];

    expect(responses.map(({ statusCode }) => statusCode)).toEqual([404, 404]);
    expect(responses.map((response) => response.json<object>())).toEqual(Array(2).fill({ code: 'PLAYER_NOT_FOUND' }));
    expect(world.participants.get().participants).toEqual([GM, ANA]);
  });
});
