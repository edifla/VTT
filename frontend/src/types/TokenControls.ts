import type { KeyboardEvent } from 'react';
import type { GridPosition } from '@vtt/geometry';
import type { Light } from '@vtt/shared';
import type { VisibleToken } from './VisibleToken';

export type TokenControls = {
  selectedId: string | null;
  announcement: string;
  select: (tokenId: string) => void;
  selectOnMap: (tokenId: string) => void;
  move: (tokenId: string, position: GridPosition) => void;
  assign: (token: VisibleToken, ownerId: string | null) => void;
  toggleLight: (light: Light) => void;
  handleKeyDown: (event: KeyboardEvent) => void;
};
