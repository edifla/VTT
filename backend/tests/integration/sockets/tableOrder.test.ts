import { parseClientMessage } from '@vtt/shared';
import type { ClientMessage } from '@vtt/shared';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Services } from '../../../src/types/Services.js';
import type { World } from '../../../src/types/World.js';
import { createTableWorld, getPosition } from '../../support/scene.js';
import { listen, openTable } from '../../support/tableClient.js';
import type { TableClient } from '../../support/tableClient.js';
import { createTestApp } from '../../support/testApp.js';

const ARRIVAL_CHECK = { interval: 1 };

type Movement = Extract<ClientMessage, { type: 'token.move' }>;

function moveWarrior({ socket }: TableClient, commandId: string, position: Movement['position']): void {
  socket.send(JSON.stringify({ type: 'token.move', commandId, tokenId: 'warrior', position }));
}

function recordArrivals(app: FastifyInstance): Movement[] {
  const arrived: Movement[] = [];
  app.websocketServer.clients.forEach((client) => {
    client.prependListener('message', (data: Buffer) => {
      const parsed = parseClientMessage(data.toString('utf8'));
      if (parsed.isValid && parsed.message.type === 'token.move') arrived.push(parsed.message);
    });
  });
  return arrived;
}

function describeResults(arrived: Movement[], sender: string): object[] {
  return arrived.flatMap(({ commandId, position }, index) => {
    const tokens: unknown = expect.arrayContaining([expect.objectContaining({ id: 'warrior', position })]);
    const view = { type: 'view.updated', revision: index + 1, tokens };
    return commandId.startsWith(sender) ? [{ type: 'command.accepted', commandId }, view] : [view];
  });
}

describe('order of the commands at the table', () => {
  let app: FastifyInstance;
  let services: Services;
  let world: World;
  let address = '';
  const enter = async (participantId: string): Promise<TableClient> =>
    openTable(address, services.sessions.start({ participantId, previousToken: undefined }));

  beforeEach(async () => {
    world = createTableWorld();
    ({ app, services } = await createTestApp(world));
    address = await listen(app);
  });

  afterEach(async () => {
    await app.close();
  });

  it('applies simultaneous movements in the order of arrival and shows them to both in that order', async () => {
    const [gm, ana] = [await enter('gm'), await enter('ana')];
    const arrived = recordArrivals(app);

    for (let column = 0; column < 8; column += 1) {
      const count = arrived.length;
      moveWarrior(ana, `ana-${column}`, { column, row: 5 });
      await vi.waitFor(() => { expect(arrived).toHaveLength(count + 1); }, ARRIVAL_CHECK);
      moveWarrior(gm, `gm-${column}`, { column, row: 6 });
      await vi.waitFor(() => { expect(arrived).toHaveLength(count + 2); }, ARRIVAL_CHECK);
    }

    const [forAna, forGm] = [describeResults(arrived, 'ana'), describeResults(arrived, 'gm')];
    await vi.waitFor(() => { expect(ana.messages.slice(-forAna.length)).toMatchObject(forAna); });
    await vi.waitFor(() => { expect(gm.messages.slice(-forGm.length)).toMatchObject(forGm); });
    expect(getPosition(world, 'warrior')).toEqual(arrived.at(-1)?.position);
  });
});
