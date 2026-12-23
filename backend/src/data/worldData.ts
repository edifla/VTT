import { join } from 'node:path';
import type { JsonFile } from '../types/JsonFile.js';
import type { World } from '../types/World.js';
import { createBackup } from './backupData.js';
import { createExampleWorld, NO_SESSIONS } from './exampleWorld.js';
import { listFolder } from './folderData.js';
import { JsonDocument } from './JsonDocument.js';
import { DamagedFileError, readJson, writeJsonAtomically } from './jsonFile.js';
import { removeLostReferences } from './lostReferences.js';
import { explainFailure } from './recoveryData.js';
import { sceneFileSchema } from './schemas/sceneFileSchema.js';
import { sessionsFileSchema } from './schemas/sessionsFileSchema.js';
import { worldFileSchema } from './schemas/worldFileSchema.js';
import { removeUnfinished } from './unfinishedData.js';

const WORLD_NAME = 'default';
const ASSETS_FOLDER = 'assets';
const WORLD_FILE = 'world.json';
const SCENE_FILE = 'scene.json';
const SESSIONS_FILE = 'sessions.json';

async function openDocument<T extends object>(
  file: JsonFile<T>,
  replacement: T | null = null,
): Promise<JsonDocument<T>> {
  try {
    const value = (await readJson(file)) ?? replacement;
    if (value) return new JsonDocument(file, value);
  } catch (error) {
    if (!(error instanceof DamagedFileError)) throw error;
  }
  throw await explainFailure(file, replacement !== null);
}

async function openDocuments(worldPath: string): Promise<World> {
  return {
    assetsPath: join(worldPath, ASSETS_FOLDER),
    participants: await openDocument({ path: join(worldPath, WORLD_FILE), schema: worldFileSchema }),
    scene: await openDocument({ path: join(worldPath, SCENE_FILE), schema: sceneFileSchema }),
    sessions: await openDocument({ path: join(worldPath, SESSIONS_FILE), schema: sessionsFileSchema }, NO_SESSIONS),
  };
}

export async function openWorld(worldsPath: string): Promise<World> {
  const worldPath = join(worldsPath, WORLD_NAME);
  if ((await listFolder(worldPath)).length === 0) await createExampleWorld(worldPath);
  const world = await openDocuments(worldPath);
  if (!(await listFolder(worldPath)).includes(SESSIONS_FILE)) {
    await writeJsonAtomically(join(worldPath, SESSIONS_FILE), NO_SESSIONS);
  }
  await createBackup(worldPath, [WORLD_FILE, SCENE_FILE, SESSIONS_FILE]);
  await removeUnfinished(worldPath);
  removeLostReferences(world);
  return world;
}

export async function saveWorld({ participants, scene, sessions }: World): Promise<void> {
  const results = await Promise.allSettled([participants.flush(), scene.flush(), sessions.flush()]);
  const failures = results.filter((result) => result.status === 'rejected').map(({ reason }): unknown => reason);
  if (failures.length > 0) throw new AggregateError(failures, `Could not save ${failures.length} of the world files`);
}
