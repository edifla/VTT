import type { SceneInfo } from '@vtt/shared';
import type { TableSceneView } from './TableSceneView';

export type TableState = {
  scene: SceneInfo | null;
  view: TableSceneView | null;
  connectedIds: readonly string[] | null;
  isLost: boolean;
  error: string | null;
};
