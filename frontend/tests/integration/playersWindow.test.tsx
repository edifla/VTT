import { act, cleanup, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { FakeSocket } from '../support/FakeSocket';
import { openGmTable } from '../support/gmTable';
import { createOpenedMap } from '../support/openedMap';
import { clickOn } from '../support/playerTable';

vi.mock('../../src/canvas/openMap');

const OPENERS = ['Na mesa', 'Ajustes'];

function getOpener(region: string): HTMLElement {
  return within(screen.getByRole('region', { name: region })).getByRole('button', { name: 'Gerenciar jogadores' });
}

function findWindow(): HTMLElement | null {
  return screen.queryByRole('dialog', { name: 'Jogadores' });
}

describe('window of the players', () => {
  beforeEach(() => openGmTable(createOpenedMap()));

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it.each(OPENERS)('opens from "%s" with the focus on the title, and gives the focus back on Esc', async (region) => {
    await userEvent.click(getOpener(region));
    const focused = document.activeElement?.textContent;
    const form = within(screen.getByRole('dialog', { name: 'Jogadores' })).getByRole('form', { name: 'Cadastrar jogador' });

    await userEvent.keyboard('{Escape}');

    expect(form).toBeDefined();
    expect(focused).toBe('Jogadores');
    expect(findWindow()).toBeNull();
    expect(document.activeElement).toBe(getOpener(region));
  });

  it('gives the focus to the settings tab when the button that opened it is gone', async () => {
    await userEvent.click(getOpener('Ajustes'));
    await clickOn('Recolher o painel');

    await clickOn('Fechar');

    expect(findWindow()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Ajustes' }));
  });

  it('keeps what was typed and takes the focus when it is opened again', async () => {
    await userEvent.click(getOpener('Na mesa'));
    await userEvent.type(screen.getByLabelText('Nome'), 'Caio');

    await userEvent.click(getOpener('Ajustes'));

    expect(document.activeElement?.textContent).toBe('Jogadores');
    expect(screen.getByLabelText<HTMLInputElement>('Nome').value).toBe('Caio');
  });

  it('closes the menu of a token first, and the window with the next Esc', async () => {
    await userEvent.click(getOpener('Na mesa'));
    act(() => { vi.mocked(openMap).mock.lastCall?.[1].onOpenMenu('goblin'); });

    await userEvent.keyboard('{Escape}');
    const afterFirst = [screen.queryByRole('menu'), findWindow()];
    await userEvent.keyboard('{Escape}');

    expect(afterFirst).toEqual([null, expect.any(HTMLElement)]);
    expect(findWindow()).toBeNull();
  });

  it('keeps the map working while it is open', async () => {
    await userEvent.click(getOpener('Na mesa'));

    act(() => { vi.mocked(openMap).mock.lastCall?.[1].onMove('warrior', { column: 3, row: 3 }); });

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'token.move', tokenId: 'warrior' }]);
    expect(findWindow()).not.toBeNull();
  });
});
