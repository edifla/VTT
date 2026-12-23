import type { Light } from '@vtt/shared';

export type LightPanelProps = {
  lights: readonly Light[];
  onToggle: (light: Light) => void;
};
