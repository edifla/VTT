import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppView } from '../../src/view/AppView';
import { ANA, BIA, GM } from '../support/participants';
import { readBodies, refuse, stubServer } from '../support/server';

const ENTRY = { needsSetup: false, participants: [GM, ANA, BIA] };
const ANA_IN = { id: 'ana', name: 'Ana', role: 'player' };

describe('entering the table', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('enters without asking for a password when the player has none', async () => {
    const send = stubServer({ 'GET /api/entry': () => Response.json(ENTRY), 'POST /api/session': () => Response.json(ANA_IN) });
    render(<AppView />);

    await userEvent.click(await screen.findByRole('radio', { name: 'Ana' }));
    expect(screen.queryByLabelText('Senha')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na mesa' }));

    expect(await screen.findByText(/Você entrou na mesa/)).toBeDefined();
    expect(readBodies(send, 'POST')).toEqual([{ participantId: 'ana' }]);
  });

  it('does not let a name in use be chosen', async () => {
    const participants = [GM, { ...ANA, isInUse: true }];
    stubServer({ 'GET /api/entry': () => Response.json({ needsSetup: false, participants }) });
    render(<AppView />);

    const option = await screen.findByRole<HTMLInputElement>('radio', { name: /Ana.*em uso/ });

    expect(option.disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Entrar na mesa' }).disabled).toBe(true);
  });

  it('explains a refusal, and forgets it when another name is chosen', async () => {
    stubServer({
      'GET /api/entry': () => Response.json(ENTRY), 'POST /api/session': () => refuse(401, 'INVALID_CREDENTIALS'),
    });
    render(<AppView />);
    await userEvent.click(await screen.findByRole('radio', { name: 'Bia' }));
    await userEvent.type(screen.getByLabelText('Senha'), 'errada{Enter}');
    const alert = await screen.findByText(/Confira o nome e a senha/);

    await userEvent.click(screen.getByRole('radio', { name: 'Mestre' }));

    expect(alert.isConnected).toBe(false);
    expect(screen.getByLabelText<HTMLInputElement>('Senha').value).toBe('');
  });

  it('shows the name as in use when someone took it first', async () => {
    let isInUse = false;
    stubServer({
      'GET /api/entry': () => Response.json({ needsSetup: false, participants: [GM, { ...ANA, isInUse }] }),
      'POST /api/session': () => { isInUse = true; return refuse(409, 'PLAYER_IN_USE'); },
    });
    render(<AppView />);
    await userEvent.click(await screen.findByRole('radio', { name: 'Ana' }));

    await userEvent.click(screen.getByRole('button', { name: 'Entrar na mesa' }));

    expect(await screen.findByText('Este nome já está em uso em outro navegador.')).toBeDefined();
    expect(screen.getByRole<HTMLInputElement>('radio', { name: /Ana.*em uso/ }).checked).toBe(false);
  });

  it('tells who is not registered to ask the GM, and updates the list', async () => {
    let participants: object[] = [GM];
    stubServer({ 'GET /api/entry': () => Response.json({ needsSetup: false, participants }) });
    render(<AppView />);
    expect(await screen.findByText(/Peça ao mestre para cadastrar você/)).toBeDefined();
    participants = [GM, ANA];

    await userEvent.click(screen.getByRole('button', { name: 'Atualizar lista' }));

    expect(await screen.findByRole('radio', { name: 'Ana' })).toBeDefined();
  });
});
