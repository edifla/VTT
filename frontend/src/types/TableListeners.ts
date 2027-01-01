import type { GmPresence, PlayerPresence, SceneInfo } from '@vtt/shared';
import type { TableSceneView } from './TableSceneView';

export type TableListeners = {
  onScene: (scene: SceneInfo) => void;
  onView: (view: TableSceneView) => void;
  onPresence: (participants: readonly (GmPresence | PlayerPresence)[]) => void;
  onDisconnected: () => void;
  onSessionOver: () => void;
  onRefused: () => void;
};
