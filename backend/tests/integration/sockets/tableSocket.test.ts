import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../../src/config/logger.js';
import type { Services } from '../../../src/types/Services.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { listen, openTable } from '../../support/tableClient.js';
import { createTestApp } from '../../support/testApp.js';

describe('connection to the table', () => {
  let app: FastifyInstance;
  let services: Services;
  let address = '';
  const enter = (participantId: string): string => services.sessions.start({ participantId, previousToken: undefined });

  beforeEach(async () => {
    vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    ({ app, services } = await createTestApp(createMemoryWorld([GM, ANA])));
    address = await listen(app);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  it.each(['', 'made-up'])('refuses the session "%s"', async (token) => {
    const { closed, messages } = await openTable(address, token);

    expect(await closed).toBe(4401);
    expect(messages).toEqual([]);
  });

  it('refuses another site, even with a valid session', async () => {
    const { closed } = await openTable(address, enter('gm'), { origin: 'http://evil.example' });

    expect(await closed).toBe(4403);
    expect(services.presence.isConnected('gm')).toBe(false);
  });

  it('shows the GM who is connected, and nothing to the player', async () => {
    const gm = await openTable(address, enter('gm'));
    const ana = await openTable(address, enter('ana'));
    const listPresence = (): unknown[] => gm.messages.filter((message) => JSON.stringify(message).includes('presence'));
    await vi.waitFor(() => { expect(listPresence()).toHaveLength(2); });

    ana.socket.close();

    await vi.waitFor(() => { expect(listPresence()).toHaveLength(3); });
    const isAnaConnected = [false, true, false];
    expect(listPresence()).toMatchObject(isAnaConnected.map((isConnected) => ({
      type: 'presence.updated', participants: [{ id: 'gm', isConnected: true }, { id: 'ana', isConnected }],
    })));
    expect(JSON.stringify(ana.messages)).not.toContain('presence');
  });

  it('disconnects a player as soon as the GM removes the registration', async () => {
    const { closed } = await openTable(address, enter('ana'));
    const cookies = { vtt_session: enter('gm') };

    await app.inject({ method: 'DELETE', url: '/api/players/ana', cookies });

    expect(await closed).toBe(4401);
  });

  it.each(['gm', ''])('ends a connection that sends a message above 16 KB and keeps running (session "%s")', async (id) => {
    const { socket, closed } = await openTable(address, id && enter(id));

    socket.send('x'.repeat(16_385));

    expect(await closed).toBeGreaterThan(1000);
    expect((await app.inject('/api/entry')).statusCode).toBe(200);
  });

  it('tells the browsers that the server is stopping', async () => {
    const { closed } = await openTable(address, enter('gm'));

    await app.close();

    expect(await closed).toBe(1001);
  });
});
