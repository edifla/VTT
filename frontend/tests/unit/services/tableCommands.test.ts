import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TableConnection } from '../../../src/services/tableConnection';
import { FakeSocket } from '../../support/FakeSocket';
import { createListeners } from '../../support/listeners';
import { SCENE, TORCH, WARRIOR } from '../../support/scene';

const MOVE = { type: 'token.move', tokenId: 'warrior', position: { column: 6, row: 4 } } as const;

describe('commands and scene of the table', () => {
  let connection: TableConnection;
  const listeners = createListeners();

  beforeEach(() => {
    FakeSocket.install();
    connection = new TableConnection(listeners);
  });

  afterEach(() => {
    connection.close();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('reports the scene and what the participant sees', () => {
    const view = { type: 'view.updated', revision: 0, tokens: [WARRIOR], lights: [TORCH] };

    FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
    FakeSocket.last.receive(view);

    expect(listeners.onScene).toHaveBeenCalledExactlyOnceWith(SCENE);
    expect(listeners.onView).toHaveBeenCalledExactlyOnceWith(view);
  });

  it('gives each command its own answer, in any order', async () => {
    FakeSocket.last.open();
    const [first, second] = [connection.execute(MOVE), connection.execute(MOVE)];
    const [firstId, secondId] = FakeSocket.last.sent.map((message) => (message as { commandId: string }).commandId);

    FakeSocket.last.receive({ type: 'command.rejected', commandId: secondId, reason: 'BLOCKED' });
    FakeSocket.last.receive({ type: 'command.accepted', commandId: firstId });

    expect(await Promise.all([first, second])).toEqual(['ACCEPTED', 'BLOCKED']);
    expect(FakeSocket.last.sent[0]).toMatchObject(MOVE);
  });

  it('answers a command that was waiting when the connection fell', async () => {
    FakeSocket.last.open();
    const move = connection.execute(MOVE);

    FakeSocket.last.end(1006);

    await expect(move).resolves.toBe('DISCONNECTED');
  });

  it('does not keep a command for later while it is not connected', async () => {
    const result = await connection.execute(MOVE);

    FakeSocket.last.open();

    expect(result).toBe('DISCONNECTED');
    expect(FakeSocket.last.sent).toEqual([]);
  });
});
