import { act, cleanup, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeSocket } from '../support/FakeSocket';
import { openGmTable } from '../support/gmTable';
import { createOpenedMap } from '../support/openedMap';
import { GM_PRESENCE } from '../support/participants';

vi.mock('../../src/canvas/openMap');

const GOBLIN_NAME = 'Goblin, coluna 13, linha 5';

function readFocus(): string | null | undefined {
  return document.activeElement?.ariaLabel ?? document.activeElement?.textContent;
}

async function openMenuWith(keys: string): Promise<void> {
  act(() => { screen.getByRole('button', { name: GOBLIN_NAME }).focus(); });
  await userEvent.keyboard(keys);
}

describe('menu of a token with the keyboard', () => {
  beforeEach(() => openGmTable(createOpenedMap()));

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it.each(['{ContextMenu}', '{Shift>}{F10}{/Shift}'])('opens with %s and gives the focus to the current choice', async (keys) => {
    await openMenuWith(keys);

    expect(screen.getByRole('menu', { name: 'Goblin' })).toBeDefined();
    expect(readFocus()).toBe('Só o mestre');
  });

  it.each([
    { keys: '{ArrowDown}', option: 'Ana' },
    { keys: '{ArrowUp}', option: 'Bia' },
    { keys: '{End}', option: 'Bia' },
    { keys: '{End}{ArrowDown}', option: 'Só o mestre' },
    { keys: '{End}{Home}', option: 'Só o mestre' },
  ])('goes to $option with $keys', async ({ keys, option }) => {
    await openMenuWith('{ContextMenu}');

    await userEvent.keyboard(keys);

    expect(readFocus()).toBe(option);
  });

  it('chooses with Enter', async () => {
    await openMenuWith('{ContextMenu}{ArrowDown}{Enter}');

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'token.assign', tokenId: 'goblin', ownerId: 'ana' }]);
  });

  it.each(['{Escape}', '{Tab}'])('closes with %s, changes nothing and returns the focus to the token', async (key) => {
    await openMenuWith('{ContextMenu}{ArrowDown}');

    await userEvent.keyboard(key);

    expect(screen.queryByRole('menu')).toBeNull();
    expect(readFocus()).toBe(GOBLIN_NAME);
    expect(FakeSocket.last.sent).toEqual([]);
  });

  it('returns the focus to the token with the close button, but not with a click outside', async () => {
    await openMenuWith('{ContextMenu}');
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    const afterButton = [screen.queryByRole('menu'), readFocus()];
    await openMenuWith('{ContextMenu}');

    await userEvent.click(screen.getByRole('img', { name: /^Mapa/ }));

    expect(afterButton).toEqual([null, GOBLIN_NAME]);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(readFocus()).not.toBe(GOBLIN_NAME);
  });

  it('keeps the focus in the menu when the focused player is removed', async () => {
    await openMenuWith('{ContextMenu}{End}');

    FakeSocket.last.receive({ type: 'presence.updated', participants: [GM_PRESENCE] });

    expect(readFocus()).toBe('Só o mestre');
  });
});
