import type { GmToken, Light, PlayerToken } from '@vtt/shared';

export type SceneView = {
  tokens: GmToken[] | PlayerToken[];
  lights: Light[];
};
