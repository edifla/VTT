import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppView } from '../../src/view/AppView';
import { ANA, GM } from '../support/participants';
import { refuse, stubServer } from '../support/server';

const ENTRY = (): Response => Response.json({ needsSetup: false, participants: [GM, ANA] });
const ANA_IN = (): Response => Response.json({ id: 'ana', name: 'Ana', role: 'player' });
const GM_IN = (): Response => Response.json({ id: 'gm', name: 'Mestre', role: 'gm' });

describe('session in the browser', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('goes straight to the table when the session is still valid, without GM tools for a player', async () => {
    stubServer({ 'GET /api/session': ANA_IN });

    render(<AppView />);

    expect(await screen.findByText(/Abrindo o mapa/)).toBeDefined();
    expect(screen.queryByRole('heading', { name: 'Jogadores' })).toBeNull();
  });

  it.each([{ answer: () => new Response(null, { status: 204 }) }, { answer: () => refuse(401, 'NOT_AUTHENTICATED') }])(
    'returns to the entry on exit, even when the session was already over',
    async ({ answer }) => {
      const answers = { 'GET /api/session': ANA_IN, 'GET /api/entry': ENTRY, 'DELETE /api/session': answer };
      stubServer(answers);
      render(<AppView />);
      await userEvent.click(await screen.findByRole('button', { name: 'Ajustes' }));
      const exit = screen.getByRole('button', { name: 'Sair da mesa' });
      answers['GET /api/session'] = () => refuse(401, 'NOT_AUTHENTICATED');

      await userEvent.click(exit);

      expect(await screen.findByRole('radio', { name: 'Ana' })).toBeDefined();
    },
  );

  it('stays at the table and explains when it cannot exit', async () => {
    stubServer({ 'GET /api/session': ANA_IN, 'DELETE /api/session': () => new Response(null, { status: 500 }) });
    render(<AppView />);

    await userEvent.click(await screen.findByRole('button', { name: 'Ajustes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sair da mesa' }));

    expect(await screen.findByText(/O servidor não conseguiu concluir/)).toBeDefined();
    expect(screen.getByRole('button', { name: 'Sair da mesa' })).toBeDefined();
  });

  it('returns to the entry with an explanation when the GM session ends', async () => {
    let answer = GM_IN;
    stubServer({
      'GET /api/session': () => answer(),
      'GET /api/entry': ENTRY,
      'GET /api/players': () => { answer = () => refuse(401, 'NOT_AUTHENTICATED'); return answer(); },
    });

    render(<AppView />);

    expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeDefined();
    expect(screen.getByRole('radio', { name: 'Mestre' })).toBeDefined();
  });

  it('tries again after the server comes back', async () => {
    const answers = { 'GET /api/session': (): Response => { throw new TypeError('offline'); }, 'GET /api/entry': ENTRY };
    stubServer(answers);
    render(<AppView />);
    expect(await screen.findByText(/Não foi possível falar com o servidor/)).toBeDefined();
    answers['GET /api/session'] = () => refuse(401, 'NOT_AUTHENTICATED');

    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('radio', { name: 'Ana' })).toBeDefined();
  });
});
