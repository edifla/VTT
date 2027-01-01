import { useCallback, useEffect, useRef, useState } from 'react';
import type { SceneInfo } from '@vtt/shared';
import { TableConnection } from '../services/tableConnection';
import type { Table } from '../types/Table';
import type { TableCommand } from '../types/TableCommand';
import type { TableListeners } from '../types/TableListeners';
import type { TableSceneView } from '../types/TableSceneView';
import type { TableState } from '../types/TableState';
import type { TableStateUpdate } from '../types/TableStateUpdate';

const EMPTY: TableState = { scene: null, view: null, connectedIds: null, isLost: false, error: null };
const REFUSED = 'O servidor não aceita conexões por este endereço. Abra a mesa pelo endereço que o mestre enviou.';

function receiveScene(current: TableState, scene: SceneInfo): TableState {
  return { ...current, scene, view: scene.id === current.scene?.id ? current.view : null, error: null };
}

function receiveView(current: TableState, view: TableSceneView): TableState {
  const isOutdated = !current.isLost && current.view !== null && view.revision < current.view.revision;
  return isOutdated ? current : { ...current, view, isLost: false };
}

function createListeners(
  update: (receive: TableStateUpdate) => void,
  onSessionOver: () => Promise<void>,
): TableListeners {
  function change(changed: Partial<TableState>): void {
    update((current) => ({ ...current, ...changed }));
  }
  return {
    onScene(scene) { update((current) => receiveScene(current, scene)); },
    onView(view) { update((current) => receiveView(current, view)); },
    onPresence(participants) {
      change({ connectedIds: participants.flatMap(({ id, isConnected }) => (isConnected && id !== undefined ? [id] : [])) });
    },
    onDisconnected() { change({ connectedIds: null, isLost: true }); },
    onRefused() { change({ error: REFUSED }); },
    onSessionOver() { void onSessionOver(); },
  };
}

export function useTable(onSessionOver: () => Promise<void>): Table {
  const [state, setState] = useState(EMPTY);
  const latest = useRef(EMPTY);
  const connectionRef = useRef<TableConnection | null>(null);
  useEffect(() => {
    function update(receive: TableStateUpdate): void {
      latest.current = receive(latest.current);
      setState(latest.current);
    }
    const connection = new TableConnection(createListeners(update, onSessionOver));
    connectionRef.current = connection;
    return () => { connection.close(); };
  }, [onSessionOver]);
  const execute = useCallback(
    async (command: TableCommand) => (await connectionRef.current?.execute(command)) ?? 'DISCONNECTED',
    [],
  );
  const getView = useCallback(() => latest.current.view, []);
  return { state, getView, execute };
}
