import type { SceneInfo } from '@vtt/shared';
import type { TableParticipant } from './TableParticipant';
import type { TableSceneView } from './TableSceneView';

export type TableState = {
  scene: SceneInfo | null;
  view: TableSceneView | null;
  participants: readonly TableParticipant[] | null;
  isLost: boolean;
  error: string | null;
};
