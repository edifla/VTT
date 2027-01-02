import type { Light } from '@vtt/shared';

export type LightItemProps = {
  light: Light;
  metersPerSquare: number;
  isLocked: boolean;
  onToggle: (light: Light) => void;
};
