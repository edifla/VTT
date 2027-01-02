import type { RefObject } from 'react';

export type MapCanvasProps = {
  hostRef: RefObject<HTMLDivElement | null>;
  sceneName: string | null;
  isOpening: boolean;
};
