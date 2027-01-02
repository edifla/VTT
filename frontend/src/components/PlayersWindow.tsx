import { usePlayers } from '../hooks/usePlayers';
import type { PlayersWindowProps } from '../types/PlayersWindowProps';
import { FloatingWindow } from './FloatingWindow';
import { PlayersPanel } from './PlayersPanel';

export function PlayersWindow({ control: { titleRef, close }, connectedIds, isLocked, isCovered, onSessionOver }: PlayersWindowProps) {
  const registry = usePlayers(onSessionOver);
  return (
    <FloatingWindow title="Jogadores" titleRef={titleRef} isCovered={isCovered} onClose={close}>
      <PlayersPanel registry={registry} connectedIds={connectedIds} isLocked={isLocked} onRemoved={() => { titleRef.current?.focus(); }} />
    </FloatingWindow>
  );
}
