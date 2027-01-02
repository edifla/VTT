import { usePlayers } from '../hooks/usePlayers';
import type { GmToolsProps } from '../types/GmToolsProps';
import { PlayersPanel } from './PlayersPanel';

export function GmTools({ connectedIds, onSessionOver }: GmToolsProps) {
  const registry = usePlayers(onSessionOver);
  return <PlayersPanel registry={registry} connectedIds={connectedIds} />;
}
