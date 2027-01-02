import type { CameraCommands } from './CameraCommands';
import type { MapInput } from './MapInput';

export type OpenedMap = {
  camera: CameraCommands;
  update: (input: MapInput) => void;
  close: () => void;
};
