import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { AppView } from '../../src/view/AppView';
import { FakeSocket } from '../support/FakeSocket';
import { createOpenedMap } from '../support/openedMap';
import { SCENE, TORCH, WARRIOR } from '../support/scene';
import { stubServer } from '../support/server';

vi.mock('../../src/canvas/openMap');

const NOTICE = /Conexão perdida/;
const map = createOpenedMap();

function showWarriorAt(revision: number, column: number): void {
  const tokens = [{ ...WARRIOR, position: { column, row: 4 } }];
  FakeSocket.last.receive({ type: 'view.updated', revision, tokens, lights: [TORCH] });
}

async function reconnect(scene = SCENE): Promise<void> {
  const { length } = FakeSocket.sockets;
  await vi.waitFor(() => { expect(FakeSocket.sockets).toHaveLength(length + 1); }, { timeout: 2000 });
  FakeSocket.last.open();
  FakeSocket.last.receive({ type: 'scene.loaded', scene });
}

describe('table when the connection falls', () => {
  beforeEach(async () => {
    vi.mocked(openMap).mockResolvedValue(map);
    stubServer({ 'GET /api/session': () => Response.json({ id: 'ana', name: 'Ana', role: 'player' }) });
    render(<AppView />);
    await vi.waitFor(() => { FakeSocket.last.open(); });
    FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
    showWarriorAt(7, 7);
    await userEvent.click(await screen.findByRole('button', { name: /Guerreira/ }));
    FakeSocket.last.readyState = 3;
    FakeSocket.last.end(1006);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('warns, keeps the map and refuses to move without keeping the move for later', async () => {
    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByText(NOTICE)).toBeDefined();
    expect(await screen.findByText('Sem conexão com o servidor. Nada mudou.')).toBeDefined();
    await reconnect();
    showWarriorAt(0, 7);
    expect(FakeSocket.last.sent).toEqual([]);
  });

  it('continues with the current state, the same map and the same selection', async () => {
    await reconnect();
    const beforeView = screen.queryByText(NOTICE);
    showWarriorAt(0, 3);

    expect(beforeView).not.toBeNull();
    expect(screen.queryByText(NOTICE)).toBeNull();
    expect(screen.getByRole('button', { name: /coluna 4, linha 5/, pressed: true })).toBeDefined();
    expect(map.close).not.toHaveBeenCalled();
  });

  it('does not mix the tokens of another scene with the new one', async () => {
    await reconnect({ ...SCENE, id: 'cave', name: 'Caverna' });

    expect(screen.queryByRole('button', { name: /Guerreira/ })).toBeNull();
  });
});
