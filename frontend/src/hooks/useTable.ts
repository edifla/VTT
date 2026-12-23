import { useEffect, useState } from 'react';
import { TableConnection } from '../services/tableConnection';
import type { TableState } from '../types/TableState';

const DISCONNECTED: TableState = { connectedIds: null, error: null };
const REFUSED = 'O servidor não aceita conexões por este endereço. Abra a mesa pelo endereço que o mestre enviou.';

export function useTable(onSessionOver: () => Promise<void>): TableState {
  const [state, setState] = useState(DISCONNECTED);
  useEffect(() => {
    const connection = new TableConnection({
      onPresence(participants) {
        const connected = participants.filter(({ isConnected }) => isConnected);
        setState({ connectedIds: connected.map(({ id }) => id), error: null });
      },
      onDisconnected() { setState(DISCONNECTED); },
      onRefused() { setState({ connectedIds: null, error: REFUSED }); },
      onSessionOver() { void onSessionOver(); },
    });
    return () => { connection.close(); };
  }, [onSessionOver]);
  return state;
}
