import { act, cleanup, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { FakeSocket } from '../support/FakeSocket';
import { openGmTable } from '../support/gmTable';
import { createOpenedMap } from '../support/openedMap';
import { ANA_PRESENCE, GM_PRESENCE } from '../support/participants';
import { GM_TOKENS, TORCH } from '../support/scene';

vi.mock('../../src/canvas/openMap');

function readOptions(): [string | null, string | null][] {
  return screen.getAllByRole('menuitemradio').map((option) => [option.textContent, option.ariaChecked]);
}

function choose(name: string): Promise<void> {
  return userEvent.click(screen.getByRole('menuitemradio', { name }));
}

function showTokens(revision: number, tokens: object[]): void {
  FakeSocket.last.receive({ type: 'view.updated', revision, tokens, lights: [TORCH] });
}

describe('menu of a token', () => {
  beforeEach(async () => {
    await openGmTable(createOpenedMap());
    act(() => { vi.mocked(openMap).mock.lastCall?.[1].onOpenMenu('goblin'); });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('shows the name of the token and marks who controls it', () => {
    expect(screen.getByRole('menu', { name: 'Goblin' })).toBeDefined();
    expect(screen.getByRole('group', { name: 'Quem controla' })).toBeDefined();
    expect(readOptions()).toEqual([['Só o mestre', 'true'], ['Ana', 'false'], ['Bia', 'false']]);
  });

  it('gives the token to a player and changes the mark only when the server confirms', async () => {
    await choose('Bia');
    const beforeAnswer = readOptions();
    const { commandId } = FakeSocket.last.sent[0] as { commandId: string };

    FakeSocket.last.receive({ type: 'command.accepted', commandId });
    showTokens(1, GM_TOKENS.map((token) => ({ ...token, ownerId: 'bia' })));

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'token.assign', tokenId: 'goblin', ownerId: 'bia' }]);
    expect(beforeAnswer[2]).toEqual(['Bia', 'false']);
    expect(readOptions()).toEqual([['Só o mestre', 'false'], ['Ana', 'false'], ['Bia', 'true']]);
    expect(await screen.findByText('Goblin foi entregue ao jogador.')).toBeDefined();
  });

  it('takes the token back to the GM', async () => {
    showTokens(1, GM_TOKENS.map((token) => ({ ...token, ownerId: 'ana' })));

    await choose('Só o mestre');

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'token.assign', tokenId: 'goblin', ownerId: null }]);
  });

  it('asks for nothing when the current choice is chosen again', async () => {
    await choose('Só o mestre');

    expect(FakeSocket.last.sent).toEqual([]);
  });

  it('removes a removed player from the options at once', () => {
    FakeSocket.last.receive({ type: 'presence.updated', participants: [GM_PRESENCE, ANA_PRESENCE] });

    expect(readOptions().map(([name]) => name)).toEqual(['Só o mestre', 'Ana']);
  });

  it('closes when the token leaves the view', () => {
    showTokens(1, GM_TOKENS.slice(0, 1));

    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('blocks the choices while the connection is lost', async () => {
    FakeSocket.last.end(1006);

    await choose('Ana');

    expect(screen.getAllByRole('menuitemradio').map(({ ariaDisabled }) => ariaDisabled)).toEqual(['true', 'true', 'true']);
    expect(FakeSocket.last.sent).toEqual([]);
    expect(screen.queryByText('Sem conexão com o servidor. Nada mudou.')).toBeNull();
  });
});
