import { vi } from 'vitest';
import { logger } from '../../src/config/logger.js';
import type * as worldData from '../../src/data/worldData.js';
import { openWorld, saveWorld } from '../../src/data/worldData.js';
import type { World } from '../../src/types/World.js';

const opened: World[] = [];

async function openAndRegister(open: typeof openWorld, worldsPath: string): Promise<World> {
  const world = await open(worldsPath);
  opened.push(world);
  return world;
}

export function openTestWorld(worldsPath: string): Promise<World> {
  return openAndRegister(openWorld, worldsPath);
}

export function registerServerWorlds(): void {
  vi.doMock('../../src/data/worldData.js', async (importOriginal) => {
    const original = await importOriginal<typeof worldData>();
    return { ...original, openWorld: (worldsPath: string) => openAndRegister(original.openWorld, worldsPath) };
  });
}

async function saveOrReport(world: World): Promise<void> {
  try {
    await saveWorld(world);
  } catch (error) {
    logger.error('Could not finish the writes of a test world before the cleanup', error);
  }
}

export async function finishWrites(): Promise<void> {
  await Promise.all(opened.splice(0).map(saveOrReport));
}
