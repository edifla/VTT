import type { Light, SceneInfo } from '@vtt/shared';
import type { MapMargins } from './MapMargins';
import type { VisibleToken } from './VisibleToken';

export type MapInput = {
  scene: SceneInfo;
  tokens: readonly VisibleToken[];
  lights: readonly Light[];
  isGm: boolean;
  isLost: boolean;
  selectedId: string | null;
  margins: MapMargins;
};
