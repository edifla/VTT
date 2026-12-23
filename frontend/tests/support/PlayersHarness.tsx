import { PlayersPanel } from '../../src/components/PlayersPanel';
import { usePlayers } from '../../src/hooks/usePlayers';

export function PlayersHarness({ onSessionOver }: { onSessionOver: () => Promise<void> }) {
  return <PlayersPanel registry={usePlayers(onSessionOver)} connectedIds={null} />;
}
