import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Services } from '../../../src/types/Services.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA } from '../../support/participants.js';
import { listen, openTable } from '../../support/tableClient.js';
import { createTestApp } from '../../support/testApp.js';

const DAY_MS = 86_400_000;
const CHECK_MS = 10_000;

describe('session of an open connection', () => {
  let app: FastifyInstance;
  let services: Services;
  let address = '';

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    ({ app, services } = await createTestApp(createMemoryWorld([ANA])));
    address = await listen(app);
  });

  afterEach(async () => {
    vi.useRealTimers();
    await app.close();
  });

  it('lasts 30 days from the connection', async () => {
    const token = services.sessions.start({ participantId: 'ana', previousToken: undefined });
    vi.setSystemTime(Date.now() + 29 * DAY_MS);

    await openTable(address, token);

    vi.setSystemTime(Date.now() + 29 * DAY_MS);
    expect(services.sessions.find(token)?.id).toBe('ana');
  });

  it('ends the connection when it expires', async () => {
    const token = services.sessions.start({ participantId: 'ana', previousToken: undefined });
    const { closed } = await openTable(address, token);
    vi.setSystemTime(Date.now() + 30 * DAY_MS);

    vi.advanceTimersByTime(CHECK_MS);

    expect(await closed).toBe(4401);
  });
});
