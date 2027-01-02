import type { RefObject } from 'react';

export type MapLayer = {
  layerRef: RefObject<HTMLDivElement | null>;
  piecesRef: RefObject<HTMLDivElement | null>;
};
