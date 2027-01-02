import { GmTools } from '../components/GmTools';
import { MapCanvas } from '../components/MapCanvas';
import { SettingsTab } from '../components/SettingsTab';
import { SidePanel } from '../components/SidePanel';
import { TableNotices } from '../components/TableNotices';
import { TokenOverlay } from '../components/TokenOverlay';
import { TokenPanel } from '../components/TokenPanel';
import { ToolBar } from '../components/ToolBar';
import { ZoomControls } from '../components/ZoomControls';
import { useMap } from '../hooks/useMap';
import { useMapInput } from '../hooks/useMapInput';
import { usePanel } from '../hooks/usePanel';
import { useTable } from '../hooks/useTable';
import { useTokenControls } from '../hooks/useTokenControls';
import type { TableViewProps } from '../types/TableViewProps';

const NO_VIEW = { tokens: [], lights: [] };

export function TableView({ participant, onLeave, onSessionOver }: TableViewProps) {
  const table = useTable(onSessionOver);
  const controls = useTokenControls(table);
  const panel = usePanel();
  const { scene, view, connectedIds, isLost, error } = table.state;
  const isGm = participant.role === 'gm';
  const isPanelOpen = panel.openTab !== null;
  const input = useMapInput({ scene, view, isGm, selectedId: controls.selectedId, isPanelOpen });
  const { hostRef, isOpening, hasFailed, camera } = useMap(input, { onSelect: controls.selectOnMap, onMove: controls.move });
  const { tokens, lights } = view ?? NO_VIEW;
  const tools = isGm
    ? <GmTools tokens={tokens} lights={lights} controls={controls} connectedIds={connectedIds} onSessionOver={onSessionOver} />
    : <TokenPanel tokens={tokens} controls={controls} players={null} />;
  return (
    <main className="fixed inset-0 overflow-hidden bg-dark text-lg text-chalk lining-nums tabular-nums">
      <h1 className="sr-only">Mesa de jogo</h1>
      <ToolBar />
      <MapCanvas hostRef={hostRef} sceneName={input?.scene.name ?? null} isOpening={isOpening} />
      <TokenOverlay camera={camera} />
      <ZoomControls camera={camera} isPanelOpen={isPanelOpen} />
      <SidePanel panel={panel} contents={{ table: tools, settings: <SettingsTab participant={participant} onLeave={onLeave} /> }} />
      <TableNotices isLost={isLost} error={error} hasMapFailed={hasFailed} result={controls.announcement} isPanelOpen={isPanelOpen} />
    </main>
  );
}
