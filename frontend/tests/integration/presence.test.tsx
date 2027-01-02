import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppView } from '../../src/view/AppView';
import { FakeSocket } from '../support/FakeSocket';
import { ANA_PLAYER, ANA_PRESENCE, BIA_PLAYER, BIA_PRESENCE, GM } from '../support/participants';
import { refuse, stubServer } from '../support/server';
import type { Answers } from '../support/server';

const LONGER_THAN_THE_FIRST_WAIT_MS = 1200;
const SESSION_OVER = 'Sua sessão terminou. Entre de novo.';

function readPlayer(name: string): string | null | undefined {
  return screen.getByRole('heading', { name }).closest('li')?.textContent;
}

describe('presence at the table', () => {
  let answers: Answers;

  beforeEach(async () => {
    answers = {
      'GET /api/session': () => Response.json({ id: 'gm', name: 'Mestre', role: 'gm' }),
      'GET /api/players': () => Response.json([ANA_PLAYER, BIA_PLAYER]),
      'GET /api/entry': () => Response.json({ needsSetup: false, participants: [GM] }),
    };
    stubServer(answers);
    render(<AppView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Gerenciar jogadores' }));
    FakeSocket.last.receive({ type: 'presence.updated', participants: [ANA_PRESENCE, BIA_PRESENCE] });
    await screen.findByRole('heading', { name: 'Ana' });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the GM who is at the table', () => {
    const before = [readPlayer('Ana'), readPlayer('Bia')];

    FakeSocket.last.receive({ type: 'presence.updated', participants: [{ ...ANA_PRESENCE, isConnected: false }, { ...BIA_PRESENCE, isConnected: true }] });

    expect(before).toEqual(['AnaNa mesaSem senha', 'BiaFora da mesaCom senha'].map((text) => expect.stringContaining(text) as string));
    expect([readPlayer('Ana'), readPlayer('Bia')]).toEqual(['AnaFora da mesa', 'BiaNa mesa'].map((text) => expect.stringContaining(text) as string));
  });

  it('shows nothing about presence while it does not know', () => {
    const before = readPlayer('Ana');
    FakeSocket.last.end(1006);

    expect(before).toContain('Na mesa');
    expect(readPlayer('Ana')).not.toMatch(/mesa/);
  });

  it('returns to the entry with an explanation when the server ends the session', async () => {
    answers['GET /api/session'] = () => refuse(401, 'NOT_AUTHENTICATED');

    FakeSocket.last.end(4401);

    expect(await screen.findByText(SESSION_OVER)).toBeDefined();
    await new Promise((resolve) => { setTimeout(resolve, LONGER_THAN_THE_FIRST_WAIT_MS); });
    expect(FakeSocket.sockets).toHaveLength(1);
  });

  it('does not call a chosen exit the end of the session', async () => {
    answers['DELETE /api/session'] = () => {
      answers['GET /api/session'] = () => refuse(401, 'NOT_AUTHENTICATED');
      FakeSocket.last.end(4401);
      return new Response(null, { status: 204 });
    };

    await userEvent.click(screen.getByRole('button', { name: 'Sair da mesa' }));

    expect(await screen.findByRole('radio', { name: 'Mestre' })).toBeDefined();
    expect(screen.queryByText(SESSION_OVER)).toBeNull();
  });

  it('explains when the address is not allowed', async () => {
    FakeSocket.last.end(4403);

    expect(await screen.findByText(/não aceita conexões por este endereço/)).toBeDefined();
    expect(screen.queryByText(/Tentando reconectar/)).toBeNull();
  });
});
