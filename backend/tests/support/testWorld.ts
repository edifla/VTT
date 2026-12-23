import { logger } from '../../src/config/logger.js';
import { openWorld, saveWorld } from '../../src/data/worldData.js';
import type { World } from '../../src/types/World.js';

const opened: World[] = [];

export async function openTestWorld(worldsPath: string): Promise<World> {
  const world = await openWorld(worldsPath);
  opened.push(world);
  return world;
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
