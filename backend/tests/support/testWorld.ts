import { openWorld, saveWorld } from '../../src/data/worldData.js';
import type { World } from '../../src/types/World.js';

const opened: World[] = [];

export async function openTestWorld(worldsPath: string): Promise<World> {
  const world = await openWorld(worldsPath);
  opened.push(world);
  return world;
}

export async function finishWrites(): Promise<void> {
  await Promise.allSettled(opened.splice(0).map(saveWorld));
}
