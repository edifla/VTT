import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import { beforeAll, describe, expect, it } from 'vitest';
import { hashPassword } from '../../../src/services/passwordService.js';
import type { World } from '../../../src/types/World.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createTestApp, readCookie } from '../../support/testApp.js';

function login(app: FastifyInstance, payload: object, options: object = {}): Promise<LightMyRequestResponse> {
  return app.inject({ method: 'POST', url: '/api/session', payload, ...options });
}

describe('POST /api/session', () => {
  let passwordHash = '';
  const createWorld = (): World => createMemoryWorld([{ ...GM, passwordHash }, ANA]);

  beforeAll(async () => {
    passwordHash = await hashPassword('tocha acesa');
  });

  it('enters with the right password, in a cookie that scripts and other sites cannot use', async () => {
    const { app } = await createTestApp(createWorld());

    const response = await login(app, { participantId: 'gm', password: 'tocha acesa' });

    expect([response.statusCode, response.json()]).toEqual([200, { id: 'gm', name: 'Mestre', role: 'gm' }]);
    expect(response.cookies).toEqual([
      expect.objectContaining({ httpOnly: true, sameSite: 'Strict', path: '/', maxAge: 2_592_000 }),
    ]);
  });

  it('enters without a password when the player has none', async () => {
    const { app } = await createTestApp(createWorld());

    const response = await login(app, { participantId: 'ana' });

    expect([response.statusCode, response.json()]).toEqual([200, { id: 'ana', name: 'Ana', role: 'player' }]);
  });

  it.each([
    { reason: 'wrong password', payload: { participantId: 'gm', password: 'tocha apagada' } },
    { reason: 'missing password', payload: { participantId: 'gm' } },
    { reason: 'unknown participant', payload: { participantId: 'nobody', password: 'tocha acesa' } },
  ])('refuses a $reason with the same answer', async ({ payload }) => {
    const { app } = await createTestApp(createWorld());

    const response = await login(app, payload);

    expect([response.statusCode, response.json()]).toEqual([401, { code: 'INVALID_CREDENTIALS' }]);
    expect(response.cookies).toEqual([]);
  });

  it('blocks even the right password after five mistakes, only for that address', async () => {
    const { app } = await createTestApp(createWorld());
    const right = { participantId: 'gm', password: 'tocha acesa' };
    for (let turn = 0; turn < 5; turn += 1) await login(app, { participantId: 'gm', password: 'errada' });

    const blocked = await login(app, right);
    const other = await login(app, right, { remoteAddress: '192.168.0.9' });

    expect(blocked.statusCode).toBe(429);
    expect(blocked.json()).toEqual({ code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: expect.any(Number) as number });
    expect(other.statusCode).toBe(200);
  });

  it('refuses a player in use in another browser, and accepts the same browser', async () => {
    const { app, services } = await createTestApp(createWorld());
    const cookies = readCookie(await login(app, { participantId: 'ana' }));
    services.presence.connect('ana');

    const other = await login(app, { participantId: 'ana' });
    const same = await login(app, { participantId: 'ana' }, { cookies });

    expect([other.statusCode, other.json()]).toEqual([409, { code: 'PLAYER_IN_USE' }]);
    expect(same.statusCode).toBe(200);
  });
});
