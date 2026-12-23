import { afterEach, describe, expect, it, vi } from 'vitest';
import { createServices } from '../../../src/services/createServices.js';
import { connectWithSession, createConnection } from '../../support/connections.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';

function describePresence(gm: boolean, ana: boolean, anaName = 'Ana'): object {
  return {
    type: 'presence.updated',
    participants: [{ id: 'gm', name: 'Mestre', isConnected: gm }, { id: 'ana', name: anaName, isConnected: ana }],
  };
}

describe('PresenceService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('tells the GM, and only the GM, when someone enters and leaves', () => {
    const services = createServices(createMemoryWorld([GM, ANA]));
    const gm = connectWithSession(services, 'gm');
    const ana = connectWithSession(services, 'ana');

    services.presence.disconnect(ana);

    expect(gm.messages).toEqual([describePresence(true, false), describePresence(true, true), describePresence(true, false)]);
    expect(ana.messages).toEqual([]);
  });

  it.each([
    { change: { name: 'Bia' }, isConnected: true },
    { change: { name: 'Bia', password: 'tocha' }, isConnected: false },
  ])('tells the GM, and only the GM, the new name after $change', async ({ change, isConnected }) => {
    const services = createServices(createMemoryWorld([GM, ANA]));
    const gm = connectWithSession(services, 'gm');
    const ana = connectWithSession(services, 'ana');

    await services.players.update('ana', change);

    expect(gm.messages.at(-1)).toEqual(describePresence(true, isConnected, 'Bia'));
    expect(ana.messages).toEqual([]);
  });

  it('counts two tabs as one participant', () => {
    const services = createServices(createMemoryWorld([GM, ANA]));
    const gm = connectWithSession(services, 'gm');
    const first = connectWithSession(services, 'ana');
    const second = createConnection('ana', first.token);

    services.presence.connect(second);
    services.presence.disconnect(first);

    expect(services.presence.isConnected('ana')).toBe(true);
    expect(gm.messages).toHaveLength(2);
  });

  it('tells a second GM tab who is connected', () => {
    const services = createServices(createMemoryWorld([GM, ANA]));
    const first = connectWithSession(services, 'gm');
    const second = createConnection('gm', first.token);

    services.presence.connect(second);

    expect(second.messages).toEqual([describePresence(true, false)]);
    expect(first.messages).toHaveLength(1);
  });

  it('ends only the connections of a session that ended, at once', () => {
    const services = createServices(createMemoryWorld([GM, ANA]));
    const gm = connectWithSession(services, 'gm');
    const ana = connectWithSession(services, 'ana');

    services.sessions.end(ana.token);

    expect([gm.endings, ana.endings]).toEqual([0, 1]);
    expect(services.presence.isConnected('ana')).toBe(false);
    expect(gm.messages.at(-1)).toEqual(describePresence(true, false));
  });

  it('ends the connection when the same browser enters as someone else', () => {
    const services = createServices(createMemoryWorld([GM, ANA]));
    const ana = connectWithSession(services, 'ana');

    services.sessions.start({ participantId: 'gm', previousToken: ana.token });

    expect(ana.endings).toBe(1);
  });

  it('ends the connection of a session that expired', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const services = createServices(createMemoryWorld([ANA]));
    const ana = connectWithSession(services, 'ana');
    vi.setSystemTime(Date.now() + 2_592_000_000);

    services.presence.closeEnded();

    expect(ana.endings).toBe(1);
  });
});
