import type { FastifyInstance } from 'fastify';
import { beforeAll, describe, expect, it } from 'vitest';
import { hashPassword } from '../../../src/services/passwordService.js';
import type { World } from '../../../src/types/World.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createTestApp, login } from '../../support/testApp.js';

const GM_LOGIN = { participantId: 'gm', password: 'tocha acesa' };
const ANA_LOGIN = { participantId: 'ana', password: 'tocha acesa' };

async function failAsGm(app: FastifyInstance, times: number): Promise<void> {
  for (let turn = 0; turn < times; turn += 1) await login(app, { participantId: 'gm', password: 'errada' });
}

describe('POST /api/session with repeated mistakes', () => {
  let passwordHash = '';
  const createWorld = (): World => createMemoryWorld([{ ...GM, passwordHash }, { ...ANA, passwordHash }]);

  beforeAll(async () => {
    passwordHash = await hashPassword('tocha acesa');
  });

  it('blocks even the right password after five mistakes, only for that address', async () => {
    const { app } = await createTestApp(createWorld());
    await failAsGm(app, 5);

    const blocked = await login(app, GM_LOGIN);
    const other = await login(app, GM_LOGIN, { remoteAddress: '192.168.0.9' });

    expect(blocked.statusCode).toBe(429);
    expect(blocked.json()).toEqual({ code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: expect.any(Number) as number });
    expect(other.statusCode).toBe(200);
  });

  it('does not block another participant at the same address', async () => {
    const { app } = await createTestApp(createWorld());
    await failAsGm(app, 5);

    const other = await login(app, ANA_LOGIN);

    expect([other.statusCode, other.json()]).toEqual([200, { id: 'ana', name: 'Ana', role: 'player' }]);
  });

  it('keeps counting the mistakes on the GM after a player enters from the same address', async () => {
    const { app } = await createTestApp(createWorld());
    await failAsGm(app, 4);
    const player = await login(app, ANA_LOGIN);
    await failAsGm(app, 1);

    const blocked = await login(app, GM_LOGIN);

    expect(player.statusCode).toBe(200);
    expect([blocked.statusCode, blocked.json()]).toEqual([429, expect.objectContaining({ code: 'TOO_MANY_ATTEMPTS' })]);
  });
});
