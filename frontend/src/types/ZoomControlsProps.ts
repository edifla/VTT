import type { CameraCommands } from './CameraCommands';

export type ZoomControlsProps = {
  camera: CameraCommands | null;
  isPanelOpen: boolean;
};
