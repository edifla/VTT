import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { beforeEach, describe, expect, it } from 'vitest';
import { StartupError } from '../../../src/config/StartupError.js';
import { saveWorld } from '../../../src/data/worldData.js';
import { GM } from '../../support/participants.js';
import { readFolder } from '../../support/readFolder.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

describe('damaged world', () => {
  const inFolder = useTemporaryFolder();

  beforeEach(async () => {
    const world = await openTestWorld(inFolder());
    world.participants.set({ schemaVersion: 1, participants: [GM] });
    world.sessions.set({ schemaVersion: 1, sessions: [] });
    await saveWorld(world);
  });

  it.each(['world.json', 'scene.json', 'sessions.json'])('does not start or change anything with %s cut', async (name) => {
    const path = inFolder('default', name);
    await writeFile(path, (await readFile(path, 'utf8')).slice(0, -5));
    const before = await readFolder(inFolder());

    const open = openTestWorld(inFolder());

    await expect(open).rejects.toBeInstanceOf(StartupError);
    expect(await readFolder(inFolder())).toEqual(before);
  });

  it.each(['world.json', 'scene.json'])('does not create %s again when it disappears', async (name) => {
    await rm(inFolder('default', name));

    await expect(openTestWorld(inFolder())).rejects.toThrow('missing or damaged');
    expect(await readdir(inFolder('default'))).not.toContain(name);
  });

  it('does not take a failure to read as damage', async () => {
    await rm(inFolder('default', 'world.json'));
    await mkdir(inFolder('default', 'world.json'));

    await expect(openTestWorld(inFolder())).rejects.toThrow('EISDIR');
  });
});
