import type { Light } from '@vtt/shared';

export type LightsPanelProps = {
  lights: readonly Light[];
  metersPerSquare: number;
  isLocked: boolean;
  onToggle: (light: Light) => void;
};
