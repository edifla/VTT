import { describe, expect, it } from 'vitest';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createPlayersApp } from '../../support/playersApp.js';

const REQUESTS = [
  { method: 'GET', path: '' },
  { method: 'POST', path: '', payload: { name: 'Bia' } },
  { method: 'PATCH', path: '/ana', payload: { name: 'Bia' } },
  { method: 'DELETE', path: '/ana' },
] as const;

describe('access to /api/players', () => {
  it.each(REQUESTS)('refuses $method from a player', async ({ method, path, ...rest }) => {
    const world = createMemoryWorld([GM, ANA]);
    const { request } = await createPlayersApp(world, 'ana');

    const response = await request(method, path, 'payload' in rest ? rest.payload : undefined);

    expect([response.statusCode, response.json()]).toEqual([403, { code: 'FORBIDDEN' }]);
    expect(world.participants.get().participants).toEqual([GM, ANA]);
  });

  it.each(REQUESTS)('refuses $method without a session', async ({ method, path, ...rest }) => {
    const world = createMemoryWorld([GM, ANA]);
    const { app } = await createPlayersApp(world);

    const response = await app.inject({ method, url: `/api/players${path}`, ...rest });

    expect([response.statusCode, response.json()]).toEqual([401, { code: 'NOT_AUTHENTICATED' }]);
    expect(world.participants.get().participants).toEqual([GM, ANA]);
  });

  it('refuses a player before reading the content', async () => {
    const { request } = await createPlayersApp(createMemoryWorld([GM, ANA]), 'ana');

    const response = await request('POST', '', { unknown: true });

    expect(response.statusCode).toBe(403);
  });
});
