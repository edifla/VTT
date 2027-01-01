import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { beforeEach, describe, expect, it } from 'vitest';
import { addParticipant } from '../../../src/data/participantData.js';
import { replaceLight } from '../../../src/data/sceneData.js';
import { saveWorld } from '../../../src/data/worldData.js';
import { SCENE_V1, SESSIONS_V1, WORLD_V1 } from '../../support/firstVersion.js';
import { ANA } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

const FILES = { 'world.json': WORLD_V1, 'scene.json': SCENE_V1, 'sessions.json': SESSIONS_V1 };
const COLORS = ['amber', 'coral', 'blue'];
const PARTICIPANTS = WORLD_V1.participants.map((participant, index) => ({ ...participant, color: COLORS[index] }));
const SCENE = { ...SCENE_V1, schemaVersion: 2, metersPerSquare: 1.5 };

describe('world created by the first version', () => {
  const inFolder = useTemporaryFolder();

  async function readFiles(...folder: string[]): Promise<object> {
    const names = Object.keys(FILES);
    const texts = await Promise.all(names.map((name) => readFile(inFolder('default', ...folder, name), 'utf8')));
    return Object.fromEntries(names.map((name, index) => [name, JSON.parse(texts[index] ?? '') as unknown]));
  }

  beforeEach(async () => {
    await mkdir(inFolder('default'));
    await Promise.all(Object.entries(FILES).map(([name, content]) => writeFile(inFolder('default', name), JSON.stringify(content))));
  });

  it('opens with everything it had, a color for each participant and the size of the square', async () => {
    const world = await openTestWorld(inFolder());

    expect(world.participants.get().participants).toEqual(PARTICIPANTS);
    expect(world.scene.get()).toEqual(SCENE);
    expect(world.sessions.get()).toEqual(SESSIONS_V1);
  });

  it('stays the same on disk, and in the backup, while nothing changes', async () => {
    await saveWorld(await openTestWorld(inFolder()));

    const reopened = await openTestWorld(inFolder());

    const [backup = ''] = await readdir(inFolder('default', 'backups'));
    expect(await readFiles()).toEqual(FILES);
    expect(await readFiles('backups', backup)).toEqual(FILES);
    expect(reopened.participants.get().participants).toEqual(PARTICIPANTS);
  });

  it('keeps the colors and the size of the square after the next writes', async () => {
    const world = await openTestWorld(inFolder());
    const caio = { ...ANA, id: 'caio', name: 'Caio', color: 'green' } as const;
    addParticipant(world, caio);
    world.scene.get().lights.forEach((light) => { replaceLight(world, { ...light, isLit: true }); });
    await saveWorld(world);

    const reopened = await openTestWorld(inFolder());

    expect(reopened.participants.get()).toEqual({ schemaVersion: 2, participants: [...PARTICIPANTS, caio] });
    expect(reopened.scene.get()).toEqual({ ...SCENE, lights: [{ ...SCENE_V1.lights[0], isLit: true }] });
    expect(await readFiles()).toMatchObject({ 'world.json': { schemaVersion: 2 }, 'scene.json': { schemaVersion: 2 } });
  });

  it.each(['world.json', 'scene.json'])('recovers %s from its old backup', async (name) => {
    await openTestWorld(inFolder());
    const [backup = ''] = await readdir(inFolder('default', 'backups'));
    const copy = inFolder('default', 'backups', backup, name);
    await writeFile(inFolder('default', name), '{');

    await expect(openTestWorld(inFolder())).rejects.toThrow(`copy ${copy} to`);
    await copyFile(copy, inFolder('default', name));
    const world = await openTestWorld(inFolder());

    expect(world.participants.get().participants).toEqual(PARTICIPANTS);
    expect(world.scene.get()).toEqual(SCENE);
  });
});
