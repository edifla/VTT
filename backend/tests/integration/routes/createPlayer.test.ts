import { describe, expect, it } from 'vitest';
import { createConnection } from '../../support/connections.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createPlayersApp } from '../../support/playersApp.js';
import { login } from '../../support/testApp.js';

describe('creating and listing players', () => {
  it('lists only the players, with the connection and without the hashes', async () => {
    const { request, services } = await createPlayersApp(
      createMemoryWorld([GM, ANA, { ...ANA, id: 'bia', name: 'Bia', color: 'blue', passwordHash: 'hash' }]),
    );
    services.presence.connect(createConnection('bia'));

    const response = await request('GET');

    expect(response.json()).toEqual([
      { id: 'ana', name: 'Ana', color: 'coral', hasPassword: false, isConnected: false },
      { id: 'bia', name: 'Bia', color: 'blue', hasPassword: true, isConnected: true },
    ]);
  });

  it('creates a player who can enter with the password', async () => {
    const { app, request } = await createPlayersApp(createMemoryWorld([GM]));

    const response = await request('POST', '', { name: ' Bia ', password: 'tocha' });

    const player = response.json<{ id: string }>();
    expect([response.statusCode, player]).toEqual([
      201, { id: expect.any(String) as string, name: 'Bia', color: 'coral', hasPassword: true, isConnected: false },
    ]);
    expect((await login(app, { participantId: player.id })).statusCode).toBe(401);
    expect((await login(app, { participantId: player.id, password: 'tocha' })).json()).toMatchObject({ role: 'player' });
  });

  it('creates a player without a password', async () => {
    const { request } = await createPlayersApp(createMemoryWorld([GM]));

    const response = await request('POST', '', { name: 'Bia' });

    expect(response.json()).toMatchObject({ name: 'Bia', hasPassword: false });
  });

  it.each(['Ana', 'ANA', ' ana ', 'mestre'])('refuses the repeated name "%s"', async (name) => {
    const world = createMemoryWorld([GM, ANA]);
    const { request } = await createPlayersApp(world);

    const response = await request('POST', '', { name });

    expect([response.statusCode, response.json()]).toEqual([409, { code: 'NAME_TAKEN' }]);
    expect(world.participants.get().participants).toEqual([GM, ANA]);
  });

  it.each([{}, { name: '   ' }, { name: 'a'.repeat(31) }, { name: 'Bia', role: 'gm' }, { name: 'Bia', password: '' }])(
    'refuses the invalid content %j',
    async (payload) => {
      const { request } = await createPlayersApp(createMemoryWorld([GM]));

      const response = await request('POST', '', payload);

      expect([response.statusCode, response.json()]).toEqual([400, { code: 'INVALID_INPUT' }]);
    },
  );
});
