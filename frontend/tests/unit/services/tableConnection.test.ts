import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TableConnection } from '../../../src/services/tableConnection';
import { FakeSocket } from '../../support/FakeSocket';
import { createListeners } from '../../support/listeners';
import { ANA_PRESENCE } from '../../support/participants';

const PRESENCE = [ANA_PRESENCE];

describe('TableConnection', () => {
  const listeners = createListeners();

  beforeEach(() => {
    vi.useFakeTimers();
    FakeSocket.install();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('connects to the address of the page and reports who is connected', () => {
    new TableConnection(listeners);

    FakeSocket.last.receive({ type: 'presence.updated', participants: PRESENCE });

    expect(FakeSocket.last.address).toBe(`ws://${window.location.host}/api/table`);
    expect(listeners.onPresence).toHaveBeenCalledExactlyOnceWith(PRESENCE);
  });

  it('ignores a message outside the contract', () => {
    new TableConnection(listeners);

    FakeSocket.last.receive({ type: 'presence.updated', participants: [{ id: 'ana' }] });

    expect(listeners.onPresence).not.toHaveBeenCalled();
  });

  it('waits longer after each failure, up to 10 seconds', () => {
    new TableConnection(listeners);
    const waits = [1000, 2000, 4000, 8000, 10_000, 10_000];

    const attempts = waits.map((wait) => {
      const before = FakeSocket.sockets.length;
      FakeSocket.last.end(1006);
      vi.advanceTimersByTime(wait - 1);
      const early = FakeSocket.sockets.length - before;
      vi.advanceTimersByTime(1);
      return [early, FakeSocket.sockets.length - before];
    });

    expect(attempts).toEqual(waits.map(() => [0, 1]));
    expect(listeners.onSessionOver).not.toHaveBeenCalled();
  });

  it('starts from the shortest wait after it connects again', () => {
    new TableConnection(listeners);
    FakeSocket.last.end(1006);
    vi.advanceTimersByTime(1000);
    FakeSocket.last.open();
    FakeSocket.last.end(1001);

    vi.advanceTimersByTime(1000);

    expect(FakeSocket.sockets).toHaveLength(3);
  });

  it('reports a session that ended', () => {
    new TableConnection(listeners);

    FakeSocket.last.end(4401);

    expect(listeners.onDisconnected).toHaveBeenCalledOnce();
    expect(listeners.onSessionOver).toHaveBeenCalledOnce();
  });

  it('does not insist when the address is not allowed', () => {
    new TableConnection(listeners);
    FakeSocket.last.end(4403);

    vi.advanceTimersByTime(60_000);

    expect(listeners.onRefused).toHaveBeenCalledOnce();
    expect(FakeSocket.sockets).toHaveLength(1);
  });

  it('stops for good when it is closed', () => {
    const connection = new TableConnection(listeners);
    connection.close();
    FakeSocket.last.end(1005);

    vi.advanceTimersByTime(60_000);

    expect(FakeSocket.last.isClosed).toBe(true);
    expect(FakeSocket.sockets).toHaveLength(1);
    expect(listeners.onDisconnected).not.toHaveBeenCalled();
  });
});
