import type { RefObject } from 'react';
import type { CameraCommands } from './CameraCommands';

export type MapView = {
  hostRef: RefObject<HTMLDivElement | null>;
  isOpening: boolean;
  hasFailed: boolean;
  camera: CameraCommands | null;
};
