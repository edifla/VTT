import { copyFile, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { beforeEach, describe, expect, it } from 'vitest';
import { EXAMPLE_SCENE } from '../../../src/data/exampleWorld.js';
import { saveWorld } from '../../../src/data/worldData.js';
import { GM } from '../../support/participants.js';
import { readFolder } from '../../support/readFolder.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

const SESSION = { tokenHash: 'hash', participantId: 'gm', expiresAt: '2027-01-21T20:00:00.000Z' };
const FILES = ['world.json', 'scene.json', 'sessions.json'];

describe('recovery by the printed instruction', () => {
  const inFolder = useTemporaryFolder();
  let backup = '';

  async function readInstruction(pattern: RegExp): Promise<string[]> {
    const message = await openTestWorld(inFolder()).then(() => '', (error: unknown) => String(error));
    return pattern.exec(message)?.slice(1) ?? [];
  }

  async function copyAsInstructed(): Promise<string> {
    const [from = '', to = ''] = await readInstruction(/copy (.+) to (.+) and start again/);
    await copyFile(from, to);
    return from;
  }

  beforeEach(async () => {
    const world = await openTestWorld(inFolder());
    [backup = ''] = await readdir(inFolder('default', 'backups'));
    world.participants.set({ schemaVersion: 1, participants: [GM] });
    world.scene.set({ ...EXAMPLE_SCENE, name: 'Minha campanha' });
    world.sessions.set({ schemaVersion: 1, sessions: [SESSION] });
    await saveWorld(world);
  });

  it.each(FILES)('restores only %s from the backup of the first start', async (name) => {
    const path = inFolder('default', name);
    const before = await readFolder(inFolder('default'));
    await writeFile(path, '{');

    const copied = await copyAsInstructed();

    expect(copied).toBe(inFolder('default', 'backups', backup, name));
    expect(await readFolder(inFolder('default'))).toEqual({ ...before, [path]: await readFile(copied, 'utf8') });
    await expect(openTestWorld(inFolder())).resolves.toBeDefined();
  });

  it.each(['missing', 'damaged'])('uses an older backup when the file is %s in the latest', async (problem) => {
    await openTestWorld(inFolder());
    const latest = (await readdir(inFolder('default', 'backups'))).sort().at(-1) ?? '';
    const copy = inFolder('default', 'backups', latest, 'sessions.json');
    await (problem === 'missing' ? rm(copy) : writeFile(copy, '{'));
    await writeFile(inFolder('default', 'sessions.json'), '{');

    const copied = await copyAsInstructed();

    expect(copied).toBe(inFolder('default', 'backups', backup, 'sessions.json'));
    await expect(openTestWorld(inFolder())).resolves.toBeDefined();
  });

  it('asks to delete damaged sessions when no backup has them', async () => {
    await rm(inFolder('default', 'backups', backup, 'sessions.json'));
    await writeFile(inFolder('default', 'sessions.json'), '{');

    const [path = ''] = await readInstruction(/No backup has this file\. Delete (.+) and start again/);
    await rm(path);
    const world = await openTestWorld(inFolder());

    expect(path).toBe(inFolder('default', 'sessions.json'));
    expect(world.participants.get().participants).toEqual([GM]);
    expect(await readFile(path, 'utf8')).toContain('"sessions": []');
  });

  it.each(['world.json', 'scene.json'])('offers a new world when no backup has %s', async (name) => {
    await rm(inFolder('default', 'backups'), { recursive: true });
    await writeFile(inFolder('default', name), '{');

    const [folder = ''] = await readInstruction(/No backup has this file\..+move the folder (.+) to another place/);
    await rename(folder, inFolder('old'));
    const world = await openTestWorld(inFolder());

    expect(folder).toBe(inFolder('default'));
    expect(world.scene.get()).toEqual(EXAMPLE_SCENE);
  });
});
