import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toCreateRequest, toUpdateRequest } from '../../../src/services/playerRequests';
import { createPlayer, deletePlayer, fetchPlayers, updatePlayer } from '../../../src/services/playerService';
import { requestServer } from '../../../src/services/serverRequest';
import { ANA_PLAYER } from '../../support/participants';

vi.mock('../../../src/services/serverRequest');

const VALUES = { name: 'Ana', password: '', removesPassword: false };

describe('playerService', () => {
  beforeEach(() => {
    vi.mocked(requestServer).mockResolvedValue(ANA_PLAYER);
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('reads the players', async () => {
    vi.mocked(requestServer).mockResolvedValue([ANA_PLAYER]);

    const players = await fetchPlayers();

    expect(players).toEqual([ANA_PLAYER]);
  });

  it('refuses an answer outside the contract', async () => {
    vi.mocked(requestServer).mockResolvedValue([{ ...ANA_PLAYER, passwordHash: 'hash' }]);

    await expect(fetchPlayers()).rejects.toThrow();
  });

  it('creates, changes and removes a player by its address', async () => {
    await createPlayer({ name: 'Ana' });
    await updatePlayer('a/b', { name: 'Bia' });
    await deletePlayer('a/b');

    expect(vi.mocked(requestServer).mock.calls.flat()).toEqual([
      { method: 'POST', path: '/api/players', body: { name: 'Ana' } },
      { method: 'PATCH', path: '/api/players/a%2Fb', body: { name: 'Bia' } },
      { method: 'DELETE', path: '/api/players/a%2Fb' },
    ]);
  });
});

describe('player requests', () => {
  it.each([
    { values: VALUES, request: { name: 'Ana' } },
    { values: { ...VALUES, password: 'vela' }, request: { name: 'Ana', password: 'vela' } },
    { values: { ...VALUES, password: 'vela', removesPassword: true }, request: { name: 'Ana', password: null } },
  ])('changes only what was filled in: $request', ({ values, request }) => {
    expect(toUpdateRequest(values)).toEqual(request);
  });

  it('creates a player without a password when it is blank', () => {
    expect(toCreateRequest(VALUES)).toEqual({ name: 'Ana' });
  });
});
