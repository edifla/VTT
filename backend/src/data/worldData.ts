import { existsSync } from 'node:fs';
import { mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { StartupError } from '../config/StartupError.js';
import type { JsonFile } from '../types/JsonFile.js';
import type { SessionsFile } from '../types/SessionsFile.js';
import type { World } from '../types/World.js';
import { createBackup, findLatestBackup } from './backupData.js';
import { createExampleWorld } from './exampleWorld.js';
import { JsonDocument } from './JsonDocument.js';
import { DamagedFileError, readJson } from './jsonFile.js';
import { removeLostReferences } from './lostReferences.js';
import { sceneFileSchema } from './schemas/sceneFileSchema.js';
import { sessionsFileSchema } from './schemas/sessionsFileSchema.js';
import { worldFileSchema } from './schemas/worldFileSchema.js';

const WORLD_NAME = 'default';
const UNFINISHED_FILE = /^(?:world|scene|sessions)\.json\..+\.tmp$/;
const NO_SESSIONS: SessionsFile = { schemaVersion: 1, sessions: [] };

async function explainFailure(worldPath: string, file: string): Promise<StartupError> {
  const backup = await findLatestBackup(worldPath);
  const advice = backup
    ? `To recover, copy the files from ${backup} to ${worldPath} and start again.`
    : 'There is no backup of this world yet.';
  return new StartupError(`${file} is missing or damaged. Nothing was changed. ${advice}`);
}

async function openDocument<T extends object>(
  worldPath: string,
  file: JsonFile<T>,
  initialValue: T | null = null,
): Promise<JsonDocument<T>> {
  try {
    const value = (await readJson(file)) ?? initialValue;
    if (value) return new JsonDocument(file, value);
  } catch (error) {
    if (!(error instanceof DamagedFileError)) throw error;
  }
  throw await explainFailure(worldPath, file.path);
}

async function prepareFolder(worldPath: string): Promise<void> {
  await mkdir(worldPath, { recursive: true });
  const unfinished = (await readdir(worldPath)).filter((name) => UNFINISHED_FILE.test(name));
  await Promise.all(unfinished.map((name) => rm(join(worldPath, name))));
  const isNew = !existsSync(join(worldPath, 'world.json')) && (await findLatestBackup(worldPath)) === null;
  if (isNew) await createExampleWorld(worldPath);
}

export async function openWorld(worldsPath: string): Promise<World> {
  const worldPath = join(worldsPath, WORLD_NAME);
  await prepareFolder(worldPath);
  const sessionsFile = { path: join(worldPath, 'sessions.json'), schema: sessionsFileSchema };
  const world: World = {
    participants: await openDocument(worldPath, { path: join(worldPath, 'world.json'), schema: worldFileSchema }),
    scene: await openDocument(worldPath, { path: join(worldPath, 'scene.json'), schema: sceneFileSchema }),
    sessions: await openDocument(worldPath, sessionsFile, NO_SESSIONS),
  };
  const files = ['world.json', 'scene.json', ...(existsSync(sessionsFile.path) ? ['sessions.json'] : [])];
  await createBackup(worldPath, files);
  removeLostReferences(world);
  return world;
}

export async function saveWorld({ participants, scene, sessions }: World): Promise<void> {
  await Promise.all([participants.flush(), scene.flush(), sessions.flush()]);
}
