import type { Light } from '@vtt/shared';
import type { VisibleToken } from './VisibleToken';

export type TableSceneView = {
  revision: number;
  tokens: VisibleToken[];
  lights: Light[];
};
