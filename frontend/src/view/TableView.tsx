import { useMemo } from 'react';
import { ConnectionNotice } from '../components/ConnectionNotice';
import { ErrorMessage } from '../components/ErrorMessage';
import { GmTools } from '../components/GmTools';
import { MapCanvas } from '../components/MapCanvas';
import { TableHeader } from '../components/TableHeader';
import { TokenPanel } from '../components/TokenPanel';
import { useTable } from '../hooks/useTable';
import { useTokenControls } from '../hooks/useTokenControls';
import type { TableViewProps } from '../types/TableViewProps';

const NO_VIEW = { tokens: [], lights: [] };

export function TableView({ participant: { name, role }, onLeave, onSessionOver }: TableViewProps) {
  const table = useTable(onSessionOver);
  const controls = useTokenControls(table);
  const { scene, view, connectedIds, isLost, error } = table.state;
  const { selectedId } = controls;
  const isGm = role === 'gm';
  const input = useMemo(
    () => scene && view && { scene, tokens: view.tokens, lights: view.lights, isGm, selectedId },
    [scene, view, isGm, selectedId],
  );
  const { tokens, lights } = view ?? NO_VIEW;
  return (
    <div className="flex h-screen flex-col bg-dark text-lg text-chalk">
      <TableHeader name={name} onLeave={onLeave} />
      <main className="relative flex min-h-0 grow flex-col md:flex-row">
        <ConnectionNotice isLost={isLost && error === null} />
        {input ? <MapCanvas input={input} onSelect={controls.selectOnMap} onMove={controls.move} /> : <p className="grow p-6">Abrindo o mapa…</p>}
        <aside className="flex max-h-1/2 shrink-0 flex-col gap-10 overflow-y-auto border-line bg-dim p-6 max-md:border-t md:max-h-none md:w-96 md:border-l">
          {error && <ErrorMessage text={error} />}
          {isGm ? <GmTools tokens={tokens} lights={lights} controls={controls} connectedIds={connectedIds} onSessionOver={onSessionOver} /> : <TokenPanel tokens={tokens} controls={controls} players={null} />}
        </aside>
      </main>
      <p role="status" className="min-h-10 border-t border-line px-6 py-1">{controls.announcement}</p>
    </div>
  );
}
