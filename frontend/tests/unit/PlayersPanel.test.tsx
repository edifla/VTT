import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlayersPanel } from '../../src/components/PlayersPanel';
import { createPlayer, deletePlayer, fetchPlayers, updatePlayer } from '../../src/services/playerService';
import { ServerError } from '../../src/services/ServerError';
import { ANA_PLAYER, BIA_PLAYER } from '../support/participants';

vi.mock('../../src/services/playerService');

const WARNING = /Sem senha, qualquer pessoa com o endereço da mesa pode entrar/;
const onSessionOver = vi.fn(() => Promise.resolve());

describe('PlayersPanel', () => {
  beforeEach(() => {
    vi.mocked(fetchPlayers).mockResolvedValue([ANA_PLAYER, BIA_PLAYER]);
    render(<PlayersPanel connectedIds={null} onSessionOver={onSessionOver} />);
  });

  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it('warns about a new player only while there is no password', async () => {
    const before = screen.queryByText(WARNING);

    await userEvent.type(screen.getByLabelText('Senha (opcional)'), 'v');

    expect(before).not.toBeNull();
    expect(screen.queryByText(WARNING)).toBeNull();
  });

  it('registers a player, announces it and clears the form', async () => {
    vi.mocked(createPlayer).mockResolvedValue(ANA_PLAYER);

    await userEvent.type(screen.getByLabelText('Nome'), 'Caio');
    await userEvent.type(screen.getByLabelText('Senha (opcional)'), 'vela{Enter}');

    expect(await screen.findByText('Jogador cadastrado: Caio.')).toBeDefined();
    expect(createPlayer).toHaveBeenCalledExactlyOnceWith({ name: 'Caio', password: 'vela' });
    expect(screen.getByLabelText<HTMLInputElement>('Nome').value).toBe('');
    expect(fetchPlayers).toHaveBeenCalledTimes(2);
  });

  it('keeps what was typed when the name is taken', async () => {
    vi.mocked(createPlayer).mockRejectedValue(new ServerError('NAME_TAKEN'));

    await userEvent.type(screen.getByLabelText('Nome'), 'Ana{Enter}');

    expect(await screen.findByText(/Já existe alguém com este nome/)).toBeDefined();
    expect(screen.getByLabelText<HTMLInputElement>('Nome').value).toBe('Ana');
    expect(onSessionOver).not.toHaveBeenCalled();
  });

  it('warns before removing a password, saves and returns the focus to the player', async () => {
    vi.mocked(updatePlayer).mockResolvedValue(BIA_PLAYER);
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Bia' }));
    expect(screen.getAllByText(WARNING)).toHaveLength(1);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Remover a senha' }));
    expect(screen.getAllByText(WARNING)).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Cadastro salvo: Bia.')).toBeDefined();
    expect(updatePlayer).toHaveBeenCalledExactlyOnceWith('bia', { name: 'Bia', password: null });
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Bia' }).closest('li'));
  });

  it('removes a player only after confirmation and moves the focus to the list title', async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Remover Ana' }));
    expect(deletePlayer).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Remover jogador' }));

    expect(await screen.findByText('Jogador removido: Ana.')).toBeDefined();
    expect(deletePlayer).toHaveBeenCalledExactlyOnceWith('ana');
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Jogadores' }));
  });
});
