import type { GridPosition } from '@vtt/geometry';

export type StoredToken = {
  id: string;
  name: string;
  imageUrl: string;
  position: GridPosition;
  ownerId: string | null;
};
