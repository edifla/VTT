import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { TableConnection } from '../services/tableConnection';
import type { Table } from '../types/Table';
import type { TableCommand } from '../types/TableCommand';
import type { TableListeners } from '../types/TableListeners';
import type { TableState } from '../types/TableState';

const EMPTY: TableState = { scene: null, view: null, connectedIds: null, error: null };
const REFUSED = 'O servidor não aceita conexões por este endereço. Abra a mesa pelo endereço que o mestre enviou.';

function createListeners(
  setState: Dispatch<SetStateAction<TableState>>,
  onSessionOver: () => Promise<void>,
): TableListeners {
  function change(changed: Partial<TableState>): void {
    setState((current) => ({ ...current, ...changed }));
  }
  return {
    onScene(scene) { change({ scene, view: null, error: null }); },
    onView(view) {
      setState((current) => (current.view && view.revision < current.view.revision ? current : { ...current, view }));
    },
    onPresence(participants) {
      change({ connectedIds: participants.filter(({ isConnected }) => isConnected).map(({ id }) => id) });
    },
    onDisconnected() { change({ connectedIds: null }); },
    onRefused() { change({ error: REFUSED }); },
    onSessionOver() { void onSessionOver(); },
  };
}

export function useTable(onSessionOver: () => Promise<void>): Table {
  const [state, setState] = useState(EMPTY);
  const connectionRef = useRef<TableConnection | null>(null);
  useEffect(() => {
    const connection = new TableConnection(createListeners(setState, onSessionOver));
    connectionRef.current = connection;
    return () => { connection.close(); };
  }, [onSessionOver]);
  const execute = useCallback(
    async (command: TableCommand) => (await connectionRef.current?.execute(command)) ?? 'DISCONNECTED',
    [],
  );
  return { state, execute };
}
