import { useEffect, useRef, useState } from 'react';
import { focusPlayersButton } from '../services/playersButtons';
import type { PlayersWindowControl } from '../types/PlayersWindowControl';

export function usePlayersWindow(isGm: boolean): PlayersWindowControl {
  const [opening, setOpening] = useState<{ openerId: string } | null>(null);
  const titleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (opening) titleRef.current?.focus(); }, [opening]);
  function open(openerId: string): void {
    setOpening({ openerId });
  }
  function close(): void {
    setOpening(null);
    if (opening) focusPlayersButton(opening.openerId);
  }
  return { isOpen: opening !== null, titleRef, open: isGm ? open : null, close };
}
