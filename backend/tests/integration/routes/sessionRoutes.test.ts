import { describe, expect, it } from 'vitest';
import { saveWorld } from '../../../src/data/worldData.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { createTestApp, readCookie } from '../../support/testApp.js';
import { openTestWorld } from '../../support/testWorld.js';

const LOGIN = { method: 'POST', url: '/api/session', payload: { participantId: 'ana' } } as const;

describe('/api/session', () => {
  const inFolder = useTemporaryFolder();

  it('keeps the session after the server restarts', async () => {
    const world = await openTestWorld(inFolder());
    world.participants.set({ schemaVersion: 1, participants: [GM, ANA] });
    const cookies = readCookie(await (await createTestApp(world)).app.inject(LOGIN));
    await saveWorld(world);
    const { app } = await createTestApp(await openTestWorld(inFolder()));

    const response = await app.inject({ url: '/api/session', cookies });

    expect([response.statusCode, response.json()]).toEqual([200, { id: 'ana', name: 'Ana', role: 'player' }]);
  });

  it('renews the cookie when the session is used', async () => {
    const { app } = await createTestApp(createMemoryWorld([ANA]));
    const cookies = readCookie(await app.inject(LOGIN));

    const response = await app.inject({ url: '/api/session', cookies });

    expect(readCookie(response)).toEqual(cookies);
    expect(response.cookies[0]?.maxAge).toBe(2_592_000);
  });

  it('ends the session and removes the cookie on exit', async () => {
    const { app } = await createTestApp(createMemoryWorld([ANA]));
    const cookies = readCookie(await app.inject(LOGIN));

    const response = await app.inject({ method: 'DELETE', url: '/api/session', cookies });

    expect(response.statusCode).toBe(204);
    expect(readCookie(response)).toEqual({ vtt_session: '' });
    expect((await app.inject({ url: '/api/session', cookies })).statusCode).toBe(401);
  });

  it.each(['GET', 'DELETE'] as const)('refuses %s without a valid session', async (method) => {
    const { app } = await createTestApp(createMemoryWorld([ANA]));
    await app.inject(LOGIN);

    const response = await app.inject({ method, url: '/api/session', cookies: { vtt_session: 'made-up' } });

    expect([response.statusCode, response.json()]).toEqual([401, { code: 'NOT_AUTHENTICATED' }]);
  });
});
