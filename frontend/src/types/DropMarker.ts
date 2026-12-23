import type { GridPosition } from '@vtt/geometry';

export type DropMarker = {
  square: GridPosition;
  isBlocked: boolean;
};
