import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlayersPanel } from '../../src/components/PlayersPanel';
import { createPlayer, deletePlayer, fetchPlayers } from '../../src/services/playerService';
import { ServerError } from '../../src/services/ServerError';
import { ANA_PLAYER } from '../support/participants';

vi.mock('../../src/services/playerService');

const onSessionOver = vi.fn(() => Promise.resolve());

describe('failures of the players panel', () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it('invites the GM to register the first player', async () => {
    vi.mocked(fetchPlayers).mockResolvedValue([]);

    render(<PlayersPanel connectedIds={null} onSessionOver={onSessionOver} />);

    expect(await screen.findByText(/Ninguém cadastrado ainda/)).toBeDefined();
  });

  it('tries to load the list again', async () => {
    vi.mocked(fetchPlayers).mockRejectedValueOnce(new ServerError('UNEXPECTED')).mockResolvedValue([ANA_PLAYER]);
    render(<PlayersPanel connectedIds={null} onSessionOver={onSessionOver} />);

    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('heading', { name: 'Ana' })).toBeDefined();
  });

  it('gives up a removal without changing anything', async () => {
    vi.mocked(fetchPlayers).mockResolvedValue([ANA_PLAYER]);
    render(<PlayersPanel connectedIds={null} onSessionOver={onSessionOver} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Remover Ana' }));

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.getByRole('button', { name: 'Editar Ana' })).toBeDefined();
    expect(deletePlayer).not.toHaveBeenCalled();
  });

  it('warns when the session ends during a change', async () => {
    vi.mocked(fetchPlayers).mockResolvedValue([]);
    vi.mocked(createPlayer).mockRejectedValue(new ServerError('NOT_AUTHENTICATED'));
    render(<PlayersPanel connectedIds={null} onSessionOver={onSessionOver} />);

    await userEvent.type(screen.getByLabelText('Nome'), 'Ana{Enter}');

    await vi.waitFor(() => { expect(onSessionOver).toHaveBeenCalledOnce(); });
  });

  it('sends a single request when the button is pressed twice', async () => {
    vi.mocked(fetchPlayers).mockResolvedValue([]);
    vi.mocked(createPlayer).mockReturnValue(new Promise(() => undefined));
    render(<PlayersPanel connectedIds={null} onSessionOver={onSessionOver} />);
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana');

    await userEvent.dblClick(screen.getByRole('button', { name: 'Cadastrar jogador' }));

    expect(createPlayer).toHaveBeenCalledOnce();
  });
});
