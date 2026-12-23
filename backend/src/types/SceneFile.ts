import type { Light, SceneInfo } from '@vtt/shared';
import type { StoredToken } from './StoredToken.js';

export type SceneFile = SceneInfo & {
  schemaVersion: 1;
  tokens: StoredToken[];
  lights: Light[];
};
