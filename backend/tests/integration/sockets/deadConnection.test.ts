import { once } from 'node:events';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Services } from '../../../src/types/Services.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { listen, openTable } from '../../support/tableClient.js';
import { createTestApp } from '../../support/testApp.js';

const CHECK_MS = 10_000;

describe('dead connections', () => {
  let app: FastifyInstance;
  let services: Services;
  let address = '';
  const enter = (participantId: string): string => services.sessions.start({ participantId, previousToken: undefined });

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    ({ app, services } = await createTestApp(createMemoryWorld([GM, ANA])));
    address = await listen(app);
  });

  afterEach(async () => {
    vi.useRealTimers();
    await app.close();
  });

  it('are ended within 20 seconds, while the others stay', async () => {
    await openTable(address, enter('gm'));
    const dead = await openTable(address, enter('ana'), { autoPong: false });
    const answered = Promise.race([...app.websocketServer.clients].map((client) => once(client, 'pong')));
    vi.advanceTimersByTime(CHECK_MS);
    await answered;
    const isStillThere = services.presence.isConnected('ana');

    vi.advanceTimersByTime(CHECK_MS);

    expect(isStillThere).toBe(true);
    expect(await dead.closed).toBe(1006);
    await vi.waitFor(() => { expect(services.presence.isConnected('ana')).toBe(false); });
    expect(services.presence.isConnected('gm')).toBe(true);
  });

  it('do not hold the server when it stops', async () => {
    const dead = await openTable(address, enter('ana'));
    dead.socket.pause();
    const start = performance.now();

    await app.close();

    expect(performance.now() - start).toBeLessThan(3000);
    dead.socket.resume();
  });
});
