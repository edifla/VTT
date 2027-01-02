import { act, cleanup, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { FakeSocket } from '../support/FakeSocket';
import { createOpenedMap } from '../support/openedMap';
import { openPlayerTable } from '../support/playerTable';
import { GOBLIN, TORCH, WARRIOR } from '../support/scene';

vi.mock('../../src/canvas/openMap');

const NO_TOKEN = 'O mestre ainda não entregou um token a você.';
const map = createOpenedMap();

function showTokens(revision: number, tokens: object[]): void {
  FakeSocket.last.receive({ type: 'view.updated', revision, tokens, lights: [TORCH] });
}

function isWarriorSelected(): string | null {
  return screen.getByRole('button', { name: /^Guerreira/ }).ariaPressed;
}

describe('tokens of the player on the map', () => {
  beforeEach(() => openPlayerTable(map));

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it.each(['{Enter}', ' '])('selects the focused token with "%s"', async (key) => {
    act(() => { screen.getByRole('button', { name: /^Guerreira/ }).focus(); });

    await userEvent.keyboard(key);

    expect(isWarriorSelected()).toBe('true');
  });

  it.each([{ reason: 'leaves the view', tokens: [] }, { reason: 'goes to someone else', tokens: [{ ...WARRIOR, isMine: false }] }])(
    'ends the selection when the token $reason, and does not bring it back',
    async ({ tokens }) => {
      await userEvent.click(screen.getByRole('button', { name: /^Guerreira/ }));
      const before = isWarriorSelected();

      showTokens(1, tokens);
      showTokens(2, [WARRIOR]);

      expect([before, isWarriorSelected()]).toEqual(['true', 'false']);
    },
  );

  it('moves the map to the token that receives the focus with Tab, but not to a clicked one', async () => {
    act(() => { vi.mocked(openMap).mock.lastCall?.[1].onSelect('warrior'); });
    const afterClick = map.camera.reveal.mock.calls.length;

    await userEvent.tab({ shift: true });
    await userEvent.tab();

    expect(afterClick).toBe(0);
    expect(map.camera.reveal).toHaveBeenCalledExactlyOnceWith(WARRIOR.position);
  });

  it('opens no menu for a player', async () => {
    act(() => { vi.mocked(openMap).mock.lastCall?.[1].onOpenMenu('warrior'); });
    act(() => { screen.getByRole('button', { name: /^Guerreira/ }).focus(); });
    await userEvent.keyboard('{ContextMenu}');

    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.queryByText('Quem controla')).toBeNull();
  });

  it('warns a player only while they have no token', () => {
    const withToken = screen.queryByText(NO_TOKEN);

    showTokens(1, [GOBLIN]);

    expect(withToken).toBeNull();
    expect(screen.getByText(NO_TOKEN)).toBeDefined();
  });
});
