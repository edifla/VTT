import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../../src/config/logger.js';
import type { Services } from '../../../src/types/Services.js';
import type { World } from '../../../src/types/World.js';
import { createTableWorld, getPosition } from '../../support/scene.js';
import { listen, openTable } from '../../support/tableClient.js';
import { createTestApp } from '../../support/testApp.js';

const START = { column: 7, row: 4 };
const MOVE = JSON.stringify({ type: 'token.move', commandId: 'c1', tokenId: 'warrior', position: { column: 6, row: 4 } });

describe('tokens and their players', () => {
  let app: FastifyInstance;
  let services: Services;
  let world: World;
  let address = '';
  const enter = (participantId: string): string => services.sessions.start({ participantId, previousToken: undefined });

  beforeEach(async () => {
    world = createTableWorld();
    ({ app, services } = await createTestApp(world));
    address = await listen(app);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  it('keeps the token of a player who left, and lets the GM move it', async () => {
    const gm = await openTable(address, enter('gm'));
    const ana = await openTable(address, enter('ana'));
    ana.socket.close();
    await vi.waitFor(() => { expect(services.presence.isConnected('ana')).toBe(false); });
    const kept = getPosition(world, 'warrior');

    gm.socket.send(MOVE);

    const moved = { tokens: [{ id: 'warrior', ownerId: 'ana', position: { column: 6, row: 4 } }, {}] };
    await vi.waitFor(() => { expect(gm.messages.slice(-2)).toMatchObject([moved, { type: 'command.accepted' }]); });
    expect(kept).toEqual(START);
  });

  it('gives the token to the GM, on the same place, when the player is removed', async () => {
    const cookies = { vtt_session: enter('gm') };
    const gm = await openTable(address, cookies.vtt_session);

    await app.inject({ method: 'DELETE', url: '/api/players/ana', cookies });

    const released = { type: 'view.updated', tokens: [{ id: 'warrior', ownerId: null, position: START }, {}] };
    await vi.waitFor(() => { expect(gm.messages.at(-1)).toMatchObject(released); });
  });

  it('ignores a command that arrives after the session ended', async () => {
    const token = enter('ana');
    const { socket, closed } = await openTable(address, token);
    const received = new Promise((resolve) => {
      app.websocketServer.clients.forEach((client) => { client.once('message', resolve); });
    });
    app.websocketServer.clients.forEach((client) => { client.prependOnceListener('message', () => { services.sessions.end(token); }); });

    socket.send(MOVE);

    await received;
    expect(await closed).toBe(4401);
    expect(getPosition(world, 'warrior')).toEqual(START);
  });

  it('ends only the connection when a command fails unexpectedly', async () => {
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    vi.spyOn(services.commands, 'execute').mockImplementation(() => { throw new Error('unexpected'); });
    const { socket, closed } = await openTable(address, enter('ana'));

    socket.send(MOVE);

    expect(await closed).toBe(1006);
    expect(logError).toHaveBeenCalledWith('A connection to the table failed', expect.any(Error));
    expect((await app.inject('/api/entry')).statusCode).toBe(200);
  });
});
