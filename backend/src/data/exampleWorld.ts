import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, rm, rmdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SceneFile } from '../types/SceneFile.js';
import type { SessionsFile } from '../types/SessionsFile.js';
import type { WorldFile } from '../types/WorldFile.js';
import { moveIntoPlace, writeJsonAtomically } from './jsonFile.js';
import { SCENE_VERSION, WORLD_VERSION } from './schemaVersion.js';

const EXAMPLE_ASSETS = fileURLToPath(new URL('../../assets/example', import.meta.url));
const EMPTY_WORLD: WorldFile = { schemaVersion: WORLD_VERSION, participants: [] };

export const NO_SESSIONS: SessionsFile = { schemaVersion: 1, sessions: [] };

export const EXAMPLE_SCENE: SceneFile = {
  schemaVersion: SCENE_VERSION,
  id: 'example',
  name: 'Sala da tocha',
  columns: 20,
  rows: 15,
  metersPerSquare: 1.5,
  backgroundUrl: '/world-assets/map.svg',
  walls: [{ id: 'wall', from: { x: 10, y: 3 }, to: { x: 10, y: 12 } }],
  lights: [
    { id: 'torch', name: 'Tocha', position: { x: 10.5, y: 1.5 }, brightRadius: 4, dimRadius: 8, isLit: true },
  ],
  tokens: [
    {
      id: 'warrior',
      name: 'Guerreira',
      imageUrl: '/world-assets/warrior.svg',
      position: { column: 7, row: 4 },
      ownerId: null,
    },
    {
      id: 'goblin',
      name: 'Goblin',
      imageUrl: '/world-assets/goblin.svg',
      position: { column: 12, row: 4 },
      ownerId: null,
    },
  ],
};

async function writeExample(folder: string): Promise<void> {
  await cp(EXAMPLE_ASSETS, join(folder, 'assets'), { recursive: true });
  await writeJsonAtomically(join(folder, 'scene.json'), EXAMPLE_SCENE);
  await writeJsonAtomically(join(folder, 'sessions.json'), NO_SESSIONS);
  await writeJsonAtomically(join(folder, 'world.json'), EMPTY_WORLD);
}

export async function createExampleWorld(worldPath: string): Promise<void> {
  const temporaryPath = `${worldPath}.${randomUUID()}.tmp`;
  try {
    await writeExample(temporaryPath);
    if (existsSync(worldPath)) await rmdir(worldPath);
    await moveIntoPlace(temporaryPath, worldPath);
  } catch (error) {
    await rm(temporaryPath, { recursive: true, force: true });
    throw error;
  }
}
