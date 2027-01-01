import type { SceneFile } from './SceneFile.js';

export type SceneFileV1 = Omit<SceneFile, 'schemaVersion' | 'metersPerSquare'> & { schemaVersion: 1 };
