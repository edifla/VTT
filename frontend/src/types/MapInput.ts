import type { Light, SceneInfo } from '@vtt/shared';
import type { VisibleToken } from './VisibleToken';

export type MapInput = {
  scene: SceneInfo;
  tokens: readonly VisibleToken[];
  lights: readonly Light[];
  isGm: boolean;
  selectedId: string | null;
};
