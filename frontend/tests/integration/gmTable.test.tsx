import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openMap } from '../../src/canvas/openMap';
import { AppView } from '../../src/view/AppView';
import { FakeSocket } from '../support/FakeSocket';
import { ANA_PLAYER, BIA_PLAYER } from '../support/participants';
import { GM_TOKENS, SCENE, TORCH } from '../support/scene';
import { stubServer } from '../support/server';

vi.mock('../../src/canvas/openMap');

describe('table of the GM', () => {
  beforeEach(async () => {
    vi.mocked(openMap).mockRejectedValue(new Error('WebGL is not available'));
    stubServer({
      'GET /api/session': () => Response.json({ id: 'gm', name: 'Mestre', role: 'gm' }),
      'GET /api/players': () => Response.json([ANA_PLAYER, BIA_PLAYER]),
    });
    render(<AppView />);
    await screen.findByRole('heading', { name: 'Bia' });
    FakeSocket.last.open();
    FakeSocket.last.receive({ type: 'scene.loaded', scene: SCENE });
    FakeSocket.last.receive({ type: 'view.updated', revision: 0, tokens: GM_TOKENS, lights: [TORCH] });
    await screen.findByRole('button', { name: /Goblin/ });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it.each([
    { token: 'Goblin', player: 'Bia', ownerId: 'bia', text: 'Goblin foi entregue ao jogador.' },
    { token: 'Guerreira', player: 'Mestre', ownerId: null, text: 'Guerreira voltou para o mestre.' },
  ])('gives $token to $player', async ({ token, player, ownerId, text }) => {
    const owner = screen.getByRole('combobox', { name: `Quem controla ${token}` });

    await userEvent.selectOptions(owner, player);
    const { commandId } = FakeSocket.last.sent[0] as { commandId: string };
    FakeSocket.last.receive({ type: 'command.accepted', commandId });

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'token.assign', ownerId }]);
    expect(await screen.findByText(text)).toBeDefined();
  });

  it.each([
    { isLit: true, action: 'Apagar Tocha', text: 'Tocha: luz apagada.' },
    { isLit: false, action: 'Acender Tocha', text: 'Tocha: luz acesa.' },
  ])('uses "$action" to change the torch for everyone', async ({ isLit, action, text }) => {
    FakeSocket.last.receive({ type: 'view.updated', revision: 1, tokens: GM_TOKENS, lights: [{ ...TORCH, isLit }] });

    await userEvent.click(await screen.findByRole('button', { name: action }));
    const { commandId } = FakeSocket.last.sent[0] as { commandId: string };
    FakeSocket.last.receive({ type: 'command.accepted', commandId });

    expect(FakeSocket.last.sent).toMatchObject([{ type: 'light.toggle', lightId: 'torch', isLit: !isLit }]);
    expect(await screen.findByText(text)).toBeDefined();
  });

  it('explains when the browser cannot draw the map, and keeps the list working', async () => {
    expect(await screen.findByText(/não conseguiu desenhar o mapa/)).toBeDefined();
    expect(screen.getByRole('button', { name: /Goblin/ })).toBeDefined();
  });
});
