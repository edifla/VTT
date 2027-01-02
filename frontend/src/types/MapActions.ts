import type { GridPosition } from '@vtt/geometry';

export type MapActions = {
  onSelect: (tokenId: string) => void;
  onOpenMenu: (tokenId: string) => void;
  onMove: (tokenId: string, position: GridPosition) => void;
};
