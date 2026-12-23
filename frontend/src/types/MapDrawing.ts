import type { SceneInfo } from '@vtt/shared';
import type { Camera } from './Camera';
import type { DropMarker } from './DropMarker';
import type { ScreenSize } from './ScreenSize';
import type { VisibleToken } from './VisibleToken';

export type MapDrawing = {
  resize: (screen: ScreenSize) => void;
  showScene: (scene: SceneInfo) => void;
  showTokens: (tokens: readonly VisibleToken[], selectedId: string | null) => void;
  showMarker: (marker: DropMarker | null) => void;
  moveCamera: (camera: Camera) => void;
};
