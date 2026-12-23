import { mkdir, readdir, rm } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { EXAMPLE_SCENE } from '../../../src/data/exampleWorld.js';
import { saveWorld } from '../../../src/data/worldData.js';
import type { World } from '../../../src/types/World.js';
import { GM } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

describe('saveWorld', () => {
  const inFolder = useTemporaryFolder();

  async function blockFile(name: string): Promise<void> {
    await rm(inFolder('default', name));
    await mkdir(inFolder('default', name, 'content'), { recursive: true });
  }

  async function openWorldWithChanges(): Promise<World> {
    const world = await openTestWorld(inFolder());
    world.participants.set({ schemaVersion: 1, participants: [GM] });
    world.scene.set({ ...EXAMPLE_SCENE, name: 'x'.repeat(100) });
    world.sessions.set({ schemaVersion: 1, sessions: [] });
    return world;
  }

  it('waits for the other files when one fails', async () => {
    const world = await openWorldWithChanges();
    const slowWrite = Promise.withResolvers<undefined>();
    const slowScene = { ...world.scene, flush: () => slowWrite.promise };
    await blockFile('world.json');
    let hasEnded = false;

    const save = saveWorld({ ...world, scene: slowScene }).finally(() => { hasEnded = true; });
    await expect(world.participants.flush()).rejects.toThrow();
    const hasEndedEarly = hasEnded;
    slowWrite.resolve(undefined);

    expect(hasEndedEarly).toBe(false);
    await expect(save).rejects.toThrow('Could not save 1 of the world files');
  });

  it('reports every failure and leaves no temporary file', async () => {
    const world = await openWorldWithChanges();
    await blockFile('world.json');
    await blockFile('scene.json');

    const failure: unknown = await saveWorld(world).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(AggregateError);
    expect((failure as AggregateError).errors.map(String)).toEqual([
      expect.stringContaining('world.json'),
      expect.stringContaining('scene.json'),
    ]);
    expect((await readdir(inFolder('default'))).filter((name) => name.endsWith('.tmp'))).toEqual([]);
  });
});
