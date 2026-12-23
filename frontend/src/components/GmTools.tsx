import { usePlayers } from '../hooks/usePlayers';
import type { GmToolsProps } from '../types/GmToolsProps';
import { PlayersPanel } from './PlayersPanel';
import { TokenPanel } from './TokenPanel';

export function GmTools({ tokens, controls, connectedIds, onSessionOver }: GmToolsProps) {
  const registry = usePlayers(onSessionOver);
  const players = registry.state.status === 'ready' ? registry.state.players : [];
  return (
    <>
      <TokenPanel tokens={tokens} players={players} controls={controls} />
      <PlayersPanel registry={registry} connectedIds={connectedIds} />
    </>
  );
}
