import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TableConnection } from '../../../src/services/tableConnection';
import { FakeSocket } from '../../support/FakeSocket';
import { createListeners } from '../../support/listeners';

const TOGGLE = { type: 'light.toggle', lightId: 'torch', isLit: false } as const;

describe('connection that stops without a warning', () => {
  const listeners = createListeners();
  let connection: TableConnection;

  beforeEach(() => {
    vi.useFakeTimers();
    FakeSocket.install();
    connection = new TableConnection(listeners);
  });

  afterEach(() => {
    connection.close();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('opens another connection when a command gets no answer', async () => {
    const silent = FakeSocket.last;
    silent.open();
    const toggle = connection.execute(TOGGLE);

    vi.advanceTimersByTime(10_000);
    vi.advanceTimersByTime(1000);

    await expect(toggle).resolves.toBe('INTERRUPTED');
    expect(silent.isClosed).toBe(true);
    expect(listeners.onDisconnected).toHaveBeenCalledOnce();
    expect(FakeSocket.sockets).toHaveLength(2);
  });

  it('keeps the connection when the command was answered', () => {
    FakeSocket.last.open();
    void connection.execute(TOGGLE);
    FakeSocket.last.receive({ type: 'command.accepted', commandId: '1' });

    vi.advanceTimersByTime(60_000);

    expect(listeners.onDisconnected).not.toHaveBeenCalled();
    expect(FakeSocket.sockets).toHaveLength(1);
  });

  it('gives up on a connection that does not open', () => {
    vi.advanceTimersByTime(11_000);

    expect(listeners.onDisconnected).toHaveBeenCalledOnce();
    expect(FakeSocket.sockets).toHaveLength(2);
  });

  it('notices at once when the computer leaves the network, and tries only one new connection', () => {
    const lost = FakeSocket.last;
    lost.open();

    window.dispatchEvent(new Event('offline'));
    window.dispatchEvent(new Event('offline'));
    lost.end(1006);
    vi.advanceTimersByTime(1000);

    expect(listeners.onDisconnected).toHaveBeenCalledOnce();
    expect(FakeSocket.sockets).toHaveLength(2);
  });

  it('ignores what arrives late from the previous connection', () => {
    const lost = FakeSocket.last;
    lost.open();
    window.dispatchEvent(new Event('offline'));
    vi.advanceTimersByTime(1000);

    lost.receive({ type: 'presence.updated', participants: [] });

    expect(listeners.onPresence).not.toHaveBeenCalled();
  });
});
