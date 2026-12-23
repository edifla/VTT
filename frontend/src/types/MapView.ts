import type { RefObject } from 'react';

export type MapView = {
  hostRef: RefObject<HTMLDivElement | null>;
  hasFailed: boolean;
};
