import type { RefObject } from 'react';

export type PlayersWindowControl = {
  isOpen: boolean;
  titleRef: RefObject<HTMLButtonElement | null>;
  open: ((openerId: string) => void) | null;
  close: () => void;
};
