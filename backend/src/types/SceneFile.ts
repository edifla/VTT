import type { Light, SceneInfo } from '@vtt/shared';
import type { SCENE_VERSION } from '../data/schemaVersion.js';
import type { StoredToken } from './StoredToken.js';

export type SceneFile = SceneInfo & {
  schemaVersion: typeof SCENE_VERSION;
  tokens: StoredToken[];
  lights: Light[];
};
