import type { SceneFile } from './SceneFile.js';
import type { SessionsFile } from './SessionsFile.js';
import type { StoredDocument } from './StoredDocument.js';
import type { WorldFile } from './WorldFile.js';

export type World = {
  assetsPath: string;
  participants: StoredDocument<WorldFile>;
  scene: StoredDocument<SceneFile>;
  sessions: StoredDocument<SessionsFile>;
};
