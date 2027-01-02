import type { Light } from '@vtt/shared';

export type GmToolsProps = {
  lights: readonly Light[];
  onToggleLight: (light: Light) => void;
  connectedIds: readonly string[] | null;
  onSessionOver: () => Promise<void>;
};
