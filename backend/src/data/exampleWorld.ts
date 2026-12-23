import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SceneFile } from '../types/SceneFile.js';
import type { WorldFile } from '../types/WorldFile.js';
import { writeJsonAtomically } from './jsonFile.js';

const EXAMPLE_ASSETS = fileURLToPath(new URL('../../assets/example', import.meta.url));
const EMPTY_WORLD: WorldFile = { schemaVersion: 1, participants: [] };

export const EXAMPLE_SCENE: SceneFile = {
  schemaVersion: 1,
  id: 'example',
  name: 'Sala da tocha',
  columns: 20,
  rows: 15,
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

export async function createExampleWorld(worldPath: string): Promise<void> {
  await cp(EXAMPLE_ASSETS, join(worldPath, 'assets'), { recursive: true });
  await writeJsonAtomically(join(worldPath, 'scene.json'), EXAMPLE_SCENE);
  await writeJsonAtomically(join(worldPath, 'world.json'), EMPTY_WORLD);
}
