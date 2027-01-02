import { useState } from 'react';
import { LightsPanel } from '../components/LightsPanel';
import { MapCanvas } from '../components/MapCanvas';
import { PlayersWindow } from '../components/PlayersWindow';
import { SettingsTab } from '../components/SettingsTab';
import { SidePanel } from '../components/SidePanel';
import { TableNotices } from '../components/TableNotices';
import { TableRoster } from '../components/TableRoster';
import { TokenMenu } from '../components/TokenMenu';
import { TokenOverlay } from '../components/TokenOverlay';
import { ToolBar } from '../components/ToolBar';
import { ZoomControls } from '../components/ZoomControls';
import { useMap } from '../hooks/useMap';
import { useMapInput } from '../hooks/useMapInput';
import { usePanel } from '../hooks/usePanel';
import { usePlayersWindow } from '../hooks/usePlayersWindow';
import { useTable } from '../hooks/useTable';
import { useTokenControls } from '../hooks/useTokenControls';
import { useTokenMenu } from '../hooks/useTokenMenu';
import { getConnectedIds, getOwnerOptions } from '../services/participants';
import type { TableViewProps } from '../types/TableViewProps';
import type { Tool } from '../types/Tool';
import type { VisibleToken } from '../types/VisibleToken';

const NO_TOKENS: readonly VisibleToken[] = [];

export function TableView({ participant, onLeave, onSessionOver }: TableViewProps) {
  const isGm = participant.role === 'gm';
  const table = useTable(onSessionOver);
  const { scene, view, participants, isLost, error } = table.state;
  const tokens = view?.tokens ?? NO_TOKENS;
  const [tool, chooseTool] = useState<Tool>('select');
  const controls = useTokenControls(table, isGm);
  const { opened, open, close, dismiss } = useTokenMenu(tokens, isGm);
  const panel = usePanel();
  const playersWindow = usePlayersWindow(isGm);
  const input = useMapInput({ scene, view, isLost, isGm, selectedId: controls.selectedId, isPanelOpen: panel.isOpen });
  const { hostRef, isOpening, hasFailed, camera } = useMap(input, { onSelect: controls.selectOnMap, onOpenMenu: open, onMove: controls.move });
  const areLightsOpen = tool === 'lights' && input !== null;
  const hasNoToken = !isGm && view !== null && !view.tokens.some(({ isMine }) => isMine);
  return (
    <main className="fixed inset-0 overflow-hidden bg-dark text-lg text-chalk lining-nums tabular-nums">
      <h1 className="sr-only">Mesa de jogo</h1>
      <ToolBar tool={tool} isGm={isGm} onChoose={chooseTool} />
      {areLightsOpen && <LightsPanel lights={input.lights} metersPerSquare={input.scene.metersPerSquare} isLocked={isLost} onToggle={controls.toggleLight} />}
      <MapCanvas hostRef={hostRef} sceneName={input?.scene.name ?? null} isOpening={isOpening} />
      <TokenOverlay camera={camera} tokens={tokens} isGm={isGm} controls={controls} onOpenMenu={open} />
      {participants && <TableRoster participants={participants} isLost={isLost} onManage={playersWindow.open} />}
      <ZoomControls camera={camera} isPanelOpen={panel.isOpen} />
      <SidePanel panel={panel}><SettingsTab participant={participant} onManagePlayers={playersWindow.open} onLeave={onLeave} /></SidePanel>
      <TableNotices isLost={isLost} error={error} hasMapFailed={hasFailed} hasNoToken={hasNoToken} result={controls.announcement} isPanelOpen={panel.isOpen} areLightsOpen={areLightsOpen} />
      {playersWindow.isOpen && <PlayersWindow control={playersWindow} connectedIds={getConnectedIds(table.state)} isLocked={isLost} isCovered={opened !== null} onSessionOver={onSessionOver} />}
      {opened && <TokenMenu token={opened.token} place={opened.place} options={getOwnerOptions(participants)} isLocked={isLost} onAssign={controls.assign} onClose={close} onDismiss={dismiss} />}
    </main>
  );
}
