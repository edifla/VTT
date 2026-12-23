import { useEffect, useState } from 'react';
import type { Dispatch } from 'react';
import { isSessionOver } from '../services/ServerError';
import { createGmPassword, loadSession, logIn, logOut } from '../services/sessionService';
import { clearSetupCode } from '../services/setupCode';
import type { Session } from '../types/Session';
import type { SessionActions } from '../types/SessionActions';
import type { SessionState } from '../types/SessionState';

const SESSION_OVER = 'Sua sessão terminou. Entre de novo.';

function addNotice(state: SessionState): SessionState {
  return state.status === 'entry' ? { ...state, notice: SESSION_OVER } : state;
}

async function endSession(): Promise<void> {
  try {
    await logOut();
  } catch (error) {
    if (!isSessionOver(error)) throw error;
  }
}

function createActions(show: Dispatch<SessionState>): SessionActions {
  let isLeaving = false;
  return {
    async refresh() { show(await loadSession()); },
    async expire() { if (!isLeaving) show(addNotice(await loadSession())); },
    async leave() {
      isLeaving = true;
      try {
        await endSession();
        show(await loadSession());
      } finally {
        isLeaving = false;
      }
    },
    async setUp(code, password) {
      await createGmPassword(code, password);
      clearSetupCode();
      show(await loadSession());
    },
    async enter(login) {
      try {
        show({ status: 'entered', participant: await logIn(login) });
      } catch (error) {
        const current = await loadSession();
        if (current.status !== 'failed') show(current);
        throw error;
      }
    },
  };
}

export function useSession(): Session {
  const [state, setState] = useState<SessionState>({ status: 'loading' });
  const [actions] = useState(() => createActions(setState));
  useEffect(() => {
    const controller = new AbortController();
    void loadSession(controller.signal).then((loaded) => {
      if (!controller.signal.aborted) setState(loaded);
    });
    return () => { controller.abort(); };
  }, []);
  return { state, ...actions };
}
