import { usePlayers } from '../hooks/usePlayers';
import type { GmToolsProps } from '../types/GmToolsProps';
import { LightPanel } from './LightPanel';
import { PlayersPanel } from './PlayersPanel';
import { TokenPanel } from './TokenPanel';

export function GmTools({ tokens, lights, controls, connectedIds, onSessionOver }: GmToolsProps) {
  const registry = usePlayers(onSessionOver);
  const players = registry.state.status === 'ready' ? registry.state.players : [];
  return (
    <>
      <TokenPanel tokens={tokens} players={players} controls={controls} />
      <LightPanel lights={lights} onToggle={controls.toggleLight} />
      <PlayersPanel registry={registry} connectedIds={connectedIds} />
    </>
  );
}
