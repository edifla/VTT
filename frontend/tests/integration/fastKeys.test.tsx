import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { TableView } from '../../src/view/TableView';
import { FakeSocket } from '../support/FakeSocket';
import { createOpenedMap } from '../support/openedMap';
import { SCENE, TORCH, WARRIOR } from '../support/scene';

vi.mock('../../src/canvas/openMap');

function showWarriorAt(revision: number, column: number): void {
  const tokens = [{ ...WARRIOR, position: { column, row: 4 } }];
  FakeSocket.last.receive({ type: 'view.updated', revision, tokens, lights: [TORCH] });
}

function finishPendingPromises(): Promise<void> {
  return new Promise((resolve) => { setTimeout(resolve); });
}

describe('arrow keys pressed in a fast sequence', () => {
  beforeEach(async () => {
    FakeSocket.install();
    vi.mocked(openMap).mockResolvedValue(createOpenedMap());
    render(<TableView participant={{ id: 'ana', name: 'Ana', role: 'player' }} onLeave={vi.fn()} onSessionOver={vi.fn()} />);
    FakeSocket.last.open();
    FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
    showWarriorAt(0, 7);
    await screen.findByRole('button', { name: /Guerreira/ });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('counts each step from the last position received, even before the screen shows it', async () => {
    const warrior = screen.getByRole('button', { name: /Guerreira/ });
    fireEvent.click(warrior);
    fireEvent.keyDown(warrior, { key: 'ArrowRight' });

    await act(async () => {
      showWarriorAt(1, 8);
      FakeSocket.last.receive({ type: 'command.accepted', commandId: '1' });
      await finishPendingPromises();
      expect(warrior.ariaLabel).toContain('coluna 8, linha 5');
      fireEvent.keyDown(warrior, { key: 'ArrowRight' });
    });

    expect(FakeSocket.last.sent).toMatchObject([{ position: { column: 8, row: 4 } }, { position: { column: 9, row: 4 } }]);
  });
});
