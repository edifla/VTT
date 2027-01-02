import { cleanup, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeSocket } from '../support/FakeSocket';
import { openGmTable } from '../support/gmTable';
import { createOpenedMap } from '../support/openedMap';
import { ANA_PRESENCE, BIA_PRESENCE, GM_PRESENCE } from '../support/participants';
import { clickOn, openPlayerTable } from '../support/playerTable';

vi.mock('../../src/canvas/openMap');

const LONG_NAME = 'Maximiliano das Terras Frias';
const SEEN_BY_ANA = [GM_PRESENCE, ANA_PRESENCE, BIA_PRESENCE].map(({ name, color, isConnected }) => ({ name, color, isConnected, isMe: name === 'Ana' }));

function getRoster(): HTMLElement {
  return screen.getByRole('region', { name: 'Na mesa' });
}

function readRoster(): (string | null)[] {
  return within(getRoster()).getAllByRole('listitem').map(({ textContent }) => textContent);
}

function showParticipants(participants: object[]): void {
  FakeSocket.last.receive({ type: 'presence.updated', participants });
}

describe('list of who is at the table', () => {
  beforeEach(() => openGmTable(createOpenedMap()));

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('shows everyone with the color, who is away and who the participant is', () => {
    const markers = [...getRoster().querySelectorAll('li > span:first-child')].map(({ className }) => className);

    expect(readRoster()).toEqual(['Mestrevocê', 'Ana', 'Biafora']);
    expect(markers.map((name) => [/participant-\w+/.exec(name)?.[0], name.includes('bg-current')])).toEqual([
      ['participant-amber', true], ['participant-coral', true], ['participant-blue', false],
    ]);
  });

  it('changes when someone enters, leaves or is removed', () => {
    showParticipants([GM_PRESENCE, { ...ANA_PRESENCE, isConnected: false }, { ...BIA_PRESENCE, isConnected: true }]);
    const changed = readRoster();

    showParticipants([GM_PRESENCE, BIA_PRESENCE]);

    expect([changed, readRoster()]).toEqual([['Mestrevocê', 'Anafora', 'Bia'], ['Mestrevocê', 'Biafora']]);
  });

  it('offers the whole name of a participant on hover', () => {
    showParticipants([GM_PRESENCE, { ...ANA_PRESENCE, name: LONG_NAME }]);

    expect(screen.getByTitle(LONG_NAME).textContent).toBe(LONG_NAME);
  });

  it('comes after the tokens and before the zoom with Tab', async () => {
    screen.getByRole('button', { name: /^Goblin/ }).focus();

    await userEvent.tab();
    const afterTokens = document.activeElement;
    await userEvent.tab();

    expect(afterTokens).toBe(within(getRoster()).getByRole('button', { name: 'Gerenciar jogadores' }));
    expect(document.activeElement?.ariaLabel).toBe('Aproximar');
  });

  it('shows a player the same list, without any access to the registration', async () => {
    cleanup();
    await openPlayerTable(createOpenedMap());

    showParticipants(SEEN_BY_ANA);

    expect(readRoster()).toEqual(['Mestre', 'Anavocê', 'Biafora']);
    expect(screen.getByRole('region', { name: 'Ajustes' })).toBeDefined();
    expect(screen.queryByRole('button', { name: /jogador/i })).toBeNull();
    await clickOn('Ajustes');
    expect(screen.queryByRole('button', { name: /jogador/i })).toBeNull();
  });
});
