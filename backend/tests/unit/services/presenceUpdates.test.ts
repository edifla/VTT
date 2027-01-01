import { beforeEach, describe, expect, it } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import type { Services } from '../../../src/types/Services.js';
import { connectWithSession } from '../../support/connections.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';

const BIA = { ...ANA, id: 'bia', name: 'Bia', color: 'blue', passwordHash: 'hash' } as const;
const GM_PRESENCE = { name: 'Mestre', color: 'amber', isConnected: true, isMe: false };
const ANA_PRESENCE = { name: 'Ana', color: 'coral', isConnected: true, isMe: false };
const BIA_PRESENCE = { name: 'Bia', color: 'blue', isConnected: false, isMe: false };
const NEW_PLAYER = { name: 'Caio', color: 'green', isConnected: false, isMe: false };

describe('presence sent to everyone', () => {
  let services: Services;
  let gm: ReturnType<typeof connectWithSession>;
  let ana: ReturnType<typeof connectWithSession>;

  beforeEach(() => {
    services = createServices(createMemoryWorld([ANA, GM, BIA]));
    gm = connectWithSession(services, 'gm');
    ana = connectWithSession(services, 'ana');
    gm.messages.length = 0;
  });

  function getLast({ messages }: typeof gm): object | undefined {
    return messages.findLast(({ type }) => type === 'presence.updated');
  }

  function expectLast(others: object[]): void {
    const participants = [GM_PRESENCE, { ...ANA_PRESENCE, isMe: true }, ...others];
    expect(getLast(ana)).toEqual({ type: 'presence.updated', participants });
    const withIds = [{ ...GM_PRESENCE, isMe: true }, ANA_PRESENCE, ...others]
      .map((participant) => ({ ...participant, id: expect.any(String) as string }));
    expect(getLast(gm)).toEqual({ type: 'presence.updated', participants: withIds });
  }

  it('lists the GM first when someone arrives, with the id only for the GM', () => {
    connectWithSession(services, 'bia');

    expectLast([{ ...BIA_PRESENCE, isConnected: true }]);
  });

  it('tells everyone when someone leaves', () => {
    const bia = connectWithSession(services, 'bia');

    services.presence.disconnect(bia);

    expectLast([BIA_PRESENCE]);
  });

  it('tells everyone when a player is registered', async () => {
    await services.players.create({ name: 'Caio' });

    expect(gm.messages).toHaveLength(1);
    expectLast([BIA_PRESENCE, NEW_PLAYER]);
  });

  it.each([{ name: 'Beatriz' }, { name: 'Beatriz', password: 'tocha' }])('tells everyone the new name after %j', async (change) => {
    await services.players.update('bia', change);

    expectLast([{ ...BIA_PRESENCE, name: 'Beatriz' }]);
  });

  it('tells no one when only a password changes', async () => {
    await services.players.update('bia', { password: 'tocha' });

    expect(gm.messages).toEqual([]);
  });

  it('tells everyone when a player who was away is removed', () => {
    services.players.remove('bia');

    expectLast([]);
  });
});
