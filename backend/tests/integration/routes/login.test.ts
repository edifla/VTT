import { beforeAll, describe, expect, it } from 'vitest';
import { hashPassword } from '../../../src/services/passwordService.js';
import type { World } from '../../../src/types/World.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createTestApp, login } from '../../support/testApp.js';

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
});
