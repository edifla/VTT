import type { SceneInfo } from '@vtt/shared';
import type { TableParticipant } from './TableParticipant';
import type { TableSceneView } from './TableSceneView';

export type TableListeners = {
  onScene: (scene: SceneInfo) => void;
  onView: (view: TableSceneView) => void;
  onPresence: (participants: readonly TableParticipant[]) => void;
  onDisconnected: () => void;
  onSessionOver: () => void;
  onRefused: () => void;
};
