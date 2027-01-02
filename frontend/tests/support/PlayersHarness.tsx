import { useRef } from 'react';
import { PlayersWindow } from '../../src/components/PlayersWindow';

export function PlayersHarness({ onSessionOver, isLocked = false }: { isLocked?: boolean; onSessionOver: () => Promise<void> }) {
  const titleRef = useRef<HTMLButtonElement>(null);
  return <PlayersWindow control={{ titleRef, close: () => undefined }} connectedIds={null} isLocked={isLocked} isCovered={false} onSessionOver={onSessionOver} />;
}
