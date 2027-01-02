import type { ReactNode, RefObject } from 'react';

export type FloatingWindowProps = {
  title: string;
  titleRef: RefObject<HTMLButtonElement | null>;
  isCovered: boolean;
  onClose: () => void;
  children: ReactNode;
};
