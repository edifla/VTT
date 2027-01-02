import { act, cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { AppView } from '../../src/view/AppView';
import { FakeSocket } from '../support/FakeSocket';
import { createOpenedMap } from '../support/openedMap';
import { GOBLIN, SCENE, TORCH, WARRIOR } from '../support/scene';
import { stubServer } from '../support/server';

vi.mock('../../src/canvas/openMap');

const map = createOpenedMap();

function answer(message: object): void {
  const { commandId } = FakeSocket.last.sent.at(-1) as { commandId: string };
  FakeSocket.last.receive({ ...message, commandId });
}

function showWarriorAt(revision: number, column: number): void {
  const tokens = [{ ...WARRIOR, position: { column, row: 4 } }, GOBLIN];
  FakeSocket.last.receive({ type: 'view.updated', revision, tokens, lights: [TORCH] });
}

describe('table of the player', () => {
  beforeEach(async () => {
    vi.mocked(openMap).mockResolvedValue(map);
    stubServer({ 'GET /api/session': () => Response.json({ id: 'ana', name: 'Ana', role: 'player' }) });
    render(<AppView />);
    await vi.waitFor(() => { FakeSocket.last.open(); });
    FakeSocket.last.receive({ type: 'presence.updated', participants: [{ name: 'Ana', color: 'coral', isConnected: true, isMe: true }] });
    FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
    showWarriorAt(0, 7);
    await screen.findByRole('img', { name: 'Mapa: Sala da tocha' });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('moves the selected token one square with an arrow and announces the result', async () => {
    await userEvent.click(screen.getByRole('button', { name: /Guerreira/ }));
    await userEvent.keyboard('{ArrowRight}');
    const beforeAnswer = screen.getByRole('button', { name: /Guerreira/ }).textContent;

    answer({ type: 'command.accepted' });
    showWarriorAt(1, 8);

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'token.move', tokenId: 'warrior', position: { column: 8, row: 4 } }]);
    expect(beforeAnswer).toContain('coluna 8, linha 5');
    expect(await screen.findByText('Guerreira: coluna 9, linha 5.')).toBeDefined();
    expect(screen.getByRole('button', { name: /coluna 9, linha 5/ })).toBeDefined();
  });

  it('announces a refused move and leaves the token where it is', async () => {
    await userEvent.click(screen.getByRole('button', { name: /Guerreira/ }));
    await userEvent.keyboard('{ArrowRight}');

    answer({ type: 'command.rejected', reason: 'BLOCKED' });

    expect(await screen.findByText('Movimento bloqueado.')).toBeDefined();
    expect(screen.getByRole('button', { name: /coluna 8, linha 5/ })).toBeDefined();
  });

  it('ignores a view older than the current one', () => {
    showWarriorAt(2, 9);

    showWarriorAt(1, 8);

    expect(screen.getByRole('button', { name: /coluna 10, linha 5/ })).toBeDefined();
  });

  it('selects on the map, gives the focus to the token in the list and sends the move', () => {
    const actions = vi.mocked(openMap).mock.lastCall?.[1];

    act(() => { actions?.onSelect('warrior'); });
    act(() => { actions?.onMove('warrior', { column: 3, row: 3 }); });

    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Guerreira/, pressed: true }));
    expect(FakeSocket.last.sent).toMatchObject([{ position: { column: 3, row: 3 } }]);
  });

  it('does not offer the lights to a player', () => {
    expect(screen.queryByRole('heading', { name: 'Luzes' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Tocha/ })).toBeNull();
  });

  it('shows a token of someone else without any control', () => {
    expect(screen.getByText('Goblin')).toBeDefined();
    expect(screen.queryByRole('button', { name: /Goblin/ })).toBeNull();
    expect(screen.queryByRole('combobox')).toBeNull();
  });
});
