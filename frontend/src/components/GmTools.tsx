import { usePlayers } from '../hooks/usePlayers';
import type { GmToolsProps } from '../types/GmToolsProps';
import { LightPanel } from './LightPanel';
import { PlayersPanel } from './PlayersPanel';

export function GmTools({ lights, onToggleLight, connectedIds, onSessionOver }: GmToolsProps) {
  const registry = usePlayers(onSessionOver);
  return (
    <>
      <LightPanel lights={lights} onToggle={onToggleLight} />
      <PlayersPanel registry={registry} connectedIds={connectedIds} />
    </>
  );
}
