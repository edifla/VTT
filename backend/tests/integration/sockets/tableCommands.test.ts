import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Services } from '../../../src/types/Services.js';
import { createTableWorld, IN_SIGHT_OF_GOBLIN } from '../../support/scene.js';
import { listen, openTable } from '../../support/tableClient.js';
import type { TableClient } from '../../support/tableClient.js';
import { createTestApp } from '../../support/testApp.js';

function move(client: TableClient, tokenMove: { commandId: string; tokenId: string; position: object }): void {
  client.socket.send(JSON.stringify({ type: 'token.move', ...tokenMove }));
}

function answer(commandId: string, reason?: string): object {
  return reason ? { type: 'command.rejected', commandId, reason } : { type: 'command.accepted', commandId };
}

describe('commands at the table', () => {
  let app: FastifyInstance;
  let services: Services;
  let gm: TableClient;
  let ana: TableClient;
  const enter = async (participantId: string): Promise<TableClient> =>
    openTable(address, services.sessions.start({ participantId, previousToken: undefined }));
  let address = '';

  beforeEach(async () => {
    ({ app, services } = await createTestApp(createTableWorld()));
    address = await listen(app);
    [gm, ana] = [await enter('gm'), await enter('ana')];
  });

  afterEach(async () => {
    await app.close();
  });

  it('shows the new place to who moved before accepting the command, and to who sees it', async () => {
    move(ana, { commandId: 'c1', tokenId: 'warrior', position: { column: 6, row: 4 } });

    const moved = { type: 'view.updated', revision: 1, tokens: [{ id: 'warrior', position: { column: 6, row: 4 } }] };
    await vi.waitFor(() => { expect(ana.messages.slice(-2)).toMatchObject([moved, answer('c1')]); });
    await vi.waitFor(() => { expect(gm.messages.at(-1)).toMatchObject({ type: 'view.updated', revision: 1 }); });
  });

  it('sends nothing about a hidden token to the player, whatever happens to it', async () => {
    move(gm, { commandId: 'c1', tokenId: 'goblin', position: { column: 13, row: 5 } });
    move(gm, { commandId: 'c2', tokenId: 'goblin', position: { column: 12, row: 4 } });
    await vi.waitFor(() => { expect(gm.messages).toContainEqual(answer('c2')); });
    move(ana, { commandId: 'c3', tokenId: 'goblin', position: { column: 13, row: 4 } });
    await vi.waitFor(() => { expect(ana.messages).toContainEqual(answer('c3', 'NOT_AVAILABLE')); });
    expect(JSON.stringify(ana.messages)).not.toMatch(/goblin/i);

    move(ana, { commandId: 'c4', tokenId: 'warrior', position: IN_SIGHT_OF_GOBLIN });

    await vi.waitFor(() => { expect(JSON.stringify(ana.messages)).toMatch(/goblin/i); });
    expect(JSON.stringify(ana.messages)).not.toContain('ownerId');
  });

  it.each([
    { text: '{"type":"token.move","commandId":"c9"}', expected: [answer('c9', 'INVALID_MESSAGE')] },
    { text: 'not json', expected: [] },
  ])('survives the invalid message $text', async ({ text, expected }) => {
    const before = ana.messages.length;
    ana.socket.send(text);

    move(ana, { commandId: 'c1', tokenId: 'warrior', position: { column: 7, row: 4 } });

    await vi.waitFor(() => { expect(ana.messages.slice(before)).toEqual([...expected, answer('c1')]); });
  });
});
