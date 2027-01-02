import type { GridPosition, Point } from '@vtt/geometry';
import type { Camera } from './Camera';

export type CameraCommands = {
  zoomIn: () => void;
  zoomOut: () => void;
  showWholeMap: () => void;
  pan: (direction: Point) => void;
  reveal: (position: GridPosition) => void;
  follow: (show: (camera: Camera) => void) => () => void;
};
