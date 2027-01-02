import type { Point } from '@vtt/geometry';

export type CameraCommands = {
  zoomIn: () => void;
  zoomOut: () => void;
  showWholeMap: () => void;
  pan: (direction: Point) => void;
};
