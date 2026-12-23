import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { beforeEach, describe, expect, it } from 'vitest';
import { StartupError } from '../../../src/config/StartupError.js';
import { openWorld, saveWorld } from '../../../src/data/worldData.js';
import { GM } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';

describe('damaged world', () => {
  const inFolder = useTemporaryFolder();

  beforeEach(async () => {
    const world = await openWorld(inFolder());
    world.participants.set({ schemaVersion: 1, participants: [GM] });
    world.sessions.set({ schemaVersion: 1, sessions: [] });
    await saveWorld(world);
  });

  it.each(['world.json', 'scene.json', 'sessions.json'])('does not start or change anything with %s cut', async (name) => {
    const path = inFolder('default', name);
    const cut = (await readFile(path, 'utf8')).slice(0, -5);
    await writeFile(path, cut);
    const backups = await readdir(inFolder('default', 'backups'));

    const open = openWorld(inFolder());

    await expect(open).rejects.toBeInstanceOf(StartupError);
    expect(await readFile(path, 'utf8')).toBe(cut);
    expect(await readdir(inFolder('default', 'backups'))).toEqual(backups);
  });

  it.each(['world.json', 'scene.json'])('does not create %s again when it disappears', async (name) => {
    await rm(inFolder('default', name));

    await expect(openWorld(inFolder())).rejects.toThrow('missing or damaged');
    expect(await readdir(inFolder('default'))).not.toContain(name);
  });

  it('points to the latest backup', async () => {
    const [backup = ''] = await readdir(inFolder('default', 'backups'));
    await writeFile(inFolder('default', 'world.json'), '');

    const open = openWorld(inFolder());

    await expect(open).rejects.toThrow(`copy the files from ${inFolder('default', 'backups', backup)}`);
  });

  it('says when there is no backup', async () => {
    await rm(inFolder('default', 'backups'), { recursive: true });
    await writeFile(inFolder('default', 'world.json'), '');

    await expect(openWorld(inFolder())).rejects.toThrow('There is no backup of this world yet');
  });

  it('does not take a failure to read as damage', async () => {
    await rm(inFolder('default', 'world.json'));
    await mkdir(inFolder('default', 'world.json'));

    await expect(openWorld(inFolder())).rejects.toThrow('EISDIR');
  });
});
