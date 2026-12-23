import { useEffect, useMemo, useState } from 'react';
import type { Dispatch } from 'react';
import { describeError } from '../services/errorMessages';
import { createPlayer, deletePlayer, fetchPlayers, updatePlayer } from '../services/playerService';
import { isSessionOver } from '../services/ServerError';
import type { PlayerActions } from '../types/PlayerActions';
import type { PlayerRegistry } from '../types/PlayerRegistry';
import type { PlayersState } from '../types/PlayersState';

async function loadPlayers(onSessionOver: () => Promise<void>): Promise<PlayersState> {
  try {
    return { status: 'ready', players: await fetchPlayers() };
  } catch (error) {
    if (isSessionOver(error)) await onSessionOver();
    return { status: 'failed', message: describeError(error) };
  }
}

function createActions(show: Dispatch<PlayersState>, onSessionOver: () => Promise<void>): PlayerActions {
  async function applyChange(request: Promise<unknown>): Promise<void> {
    try {
      await request;
    } catch (error) {
      if (isSessionOver(error)) await onSessionOver();
      throw error;
    }
    show(await loadPlayers(onSessionOver));
  }
  return {
    async reload() { show(await loadPlayers(onSessionOver)); },
    add: (request) => applyChange(createPlayer(request)),
    change: (id, request) => applyChange(updatePlayer(id, request)),
    remove: (id) => applyChange(deletePlayer(id)),
  };
}

export function usePlayers(onSessionOver: () => Promise<void>): PlayerRegistry {
  const [state, setState] = useState<PlayersState>({ status: 'loading' });
  const actions = useMemo(() => createActions(setState, onSessionOver), [onSessionOver]);
  useEffect(() => {
    let isCurrent = true;
    void loadPlayers(onSessionOver).then((loaded) => {
      if (isCurrent) setState(loaded);
    });
    return () => { isCurrent = false; };
  }, [onSessionOver]);
  return { state, ...actions };
}
