import { act, cleanup, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { FakeSocket } from '../support/FakeSocket';
import { createOpenedMap } from '../support/openedMap';
import { clickOn, openPlayerTable } from '../support/playerTable';

vi.mock('../../src/canvas/openMap');

const map = createOpenedMap();
const ORDER = ['Selecionar', 'Vista do mapa', 'Guerreira, coluna 8, linha 5', 'Aproximar', 'Afastar', 'Ver o mapa inteiro', 'Ajustes', 'Recolher o painel'];

describe('controls over the map', () => {
  beforeEach(() => openPlayerTable(map));

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it.each([
    { name: 'Aproximar', command: 'zoomIn' as const },
    { name: 'Afastar', command: 'zoomOut' as const },
    { name: 'Ver o mapa inteiro', command: 'showWholeMap' as const },
  ])('moves the camera with "$name"', async ({ name, command }) => {
    await clickOn(name);

    expect(map.camera[command]).toHaveBeenCalledOnce();
  });

  it('follows the order tools, map, tokens, zoom, tabs and panel with Tab', async () => {
    const reached: [string, string | null | undefined][] = [];

    for (const name of ORDER) {
      await userEvent.tab();
      reached.push([name, document.activeElement?.getAttribute('aria-label')]);
    }

    expect(reached).toEqual(ORDER.map((name) => [name, name]));
  });

  it('removes the result of an action from the map after 6 seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    act(() => { vi.mocked(openMap).mock.lastCall?.[1].onMove('warrior', { column: 12, row: 4 }); });
    const { commandId } = FakeSocket.last.sent[0] as { commandId: string };
    await act(async () => {
      FakeSocket.last.receive({ type: 'command.rejected', commandId, reason: 'BLOCKED' });
      await vi.advanceTimersByTimeAsync(0);
    });
    await screen.findByText('Movimento bloqueado.');

    act(() => { vi.advanceTimersByTime(6000); });
    vi.useRealTimers();

    expect(screen.queryByText('Movimento bloqueado.')).toBeNull();
  });
});
