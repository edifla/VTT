import { describe, expect, it } from 'vitest';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { GM } from '../../support/participants.js';
import { createTestApp, readCookie } from '../../support/testApp.js';

const PASSWORD = 'tocha acesa';
const REFUSED = { code: 'SETUP_NOT_ALLOWED' };

describe('POST /api/setup', () => {
  it.each(['127.0.0.1', '::1'])('creates the GM and starts the session from %s', async (remoteAddress) => {
    const { app, services } = await createTestApp(createMemoryWorld());
    const payload = { code: services.setup.code, password: PASSWORD };

    const response = await app.inject({ method: 'POST', url: '/api/setup', payload, remoteAddress });

    expect(response.statusCode).toBe(204);
    const session = await app.inject({ url: '/api/session', cookies: readCookie(response) });
    expect(session.json()).toEqual({ id: expect.any(String) as string, name: 'Mestre', role: 'gm' });
  });

  it('gives the GM the color of the GM', async () => {
    const world = createMemoryWorld();
    const { app, services } = await createTestApp(world);
    const payload = { code: services.setup.code, password: PASSWORD };

    await app.inject({ method: 'POST', url: '/api/setup', payload });

    expect(world.participants.get().participants).toMatchObject([{ role: 'gm', color: 'amber' }]);
  });

  it('stores the password only as a hash', async () => {
    const world = createMemoryWorld();
    const { app, services } = await createTestApp(world);
    const payload = { code: services.setup.code, password: PASSWORD };

    await app.inject({ method: 'POST', url: '/api/setup', payload });

    expect(world.participants.get().participants[0]?.passwordHash).toMatch(/^scrypt\$/);
    expect(JSON.stringify(world.participants.get())).not.toContain(PASSWORD);
  });

  it.each(['192.168.0.9', '10.0.0.1', '::2'])('refuses the address %s, even with the code', async (remoteAddress) => {
    const { app, services } = await createTestApp(createMemoryWorld());
    const payload = { code: services.setup.code, password: PASSWORD };
    const headers = { 'x-forwarded-for': '127.0.0.1' };

    const response = await app.inject({ method: 'POST', url: '/api/setup', payload, remoteAddress, headers });

    expect([response.statusCode, response.json()]).toEqual([403, REFUSED]);
    expect(services.setup.isNeeded()).toBe(true);
  });

  it('refuses a wrong code', async () => {
    const { app, services } = await createTestApp(createMemoryWorld());

    const response = await app.inject({
      method: 'POST', url: '/api/setup', payload: { code: 'wrong', password: PASSWORD },
    });

    expect([response.statusCode, response.json()]).toEqual([403, REFUSED]);
    expect(services.setup.isNeeded()).toBe(true);
  });

  it('refuses to replace the password of an existing GM', async () => {
    const world = createMemoryWorld([GM]);
    const { app, services } = await createTestApp(world);
    const payload = { code: services.setup.code, password: PASSWORD };

    const response = await app.inject({ method: 'POST', url: '/api/setup', payload });

    expect([response.statusCode, response.json()]).toEqual([403, REFUSED]);
    expect(world.participants.get().participants).toEqual([GM]);
  });

  it('refuses a password with less than 8 characters', async () => {
    const { app, services } = await createTestApp(createMemoryWorld());
    const payload = { code: services.setup.code, password: '1234567' };

    const response = await app.inject({ method: 'POST', url: '/api/setup', payload });

    expect([response.statusCode, response.json()]).toEqual([400, { code: 'INVALID_INPUT' }]);
  });
});
