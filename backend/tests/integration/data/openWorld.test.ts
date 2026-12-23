import { readdir, readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { EXAMPLE_SCENE } from '../../../src/data/exampleWorld.js';
import { saveWorld } from '../../../src/data/worldData.js';
import { ANA, GM } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

const SESSION = { tokenHash: 'hash', participantId: 'ana', expiresAt: '2027-01-21T20:00:00.000Z' };

describe('openWorld', () => {
  const inFolder = useTemporaryFolder();

  it('creates the example scene on the first start', async () => {
    const world = await openTestWorld(inFolder());

    expect(world.scene.get()).toEqual(EXAMPLE_SCENE);
    expect(world.participants.get().participants).toEqual([]);
    expect(await readdir(inFolder('default'))).toEqual(
      expect.arrayContaining(['assets', 'backups', 'scene.json', 'sessions.json', 'world.json']),
    );
  });

  it('includes the images of the example scene', async () => {
    await openTestWorld(inFolder());

    const images = [EXAMPLE_SCENE.backgroundUrl, ...EXAMPLE_SCENE.tokens.map(({ imageUrl }) => imageUrl)];

    const files = await readdir(inFolder('default', 'assets'));
    expect(files).toEqual(expect.arrayContaining(images.map((url) => url.replace('/world-assets/', ''))));
  });

  it('restores participants, tokens, lights and sessions', async () => {
    const world = await openTestWorld(inFolder());
    const scene = world.scene.get();
    const tokens = scene.tokens.map((token) => ({ ...token, position: { column: 1, row: 2 }, ownerId: 'ana' }));
    const changed = { ...scene, tokens, lights: scene.lights.map((light) => ({ ...light, isLit: false })) };
    world.participants.set({ schemaVersion: 1, participants: [GM, ANA] });
    world.scene.set(changed);
    world.sessions.set({ schemaVersion: 1, sessions: [SESSION] });
    await saveWorld(world);

    const reopened = await openTestWorld(inFolder());

    expect(reopened.scene.get()).toEqual(changed);
    expect(reopened.participants.get().participants).toEqual([GM, ANA]);
    expect(reopened.sessions.get().sessions).toEqual([SESSION]);
  });

  it('includes every file in the backup of the first start', async () => {
    await openTestWorld(inFolder());

    const [backup = ''] = await readdir(inFolder('default', 'backups'));

    const files = await readdir(inFolder('default', 'backups', backup));
    expect(files.sort()).toEqual(['scene.json', 'sessions.json', 'world.json']);
  });

  it('gives back to the GM what belonged to a player who is gone', async () => {
    const world = await openTestWorld(inFolder());
    const scene = world.scene.get();
    world.scene.set({ ...scene, tokens: scene.tokens.map((token) => ({ ...token, ownerId: 'gone' })) });
    world.sessions.set({ schemaVersion: 1, sessions: [{ ...SESSION, participantId: 'gone' }] });
    await saveWorld(world);

    const reopened = await openTestWorld(inFolder());

    expect(reopened.scene.get()).toEqual(EXAMPLE_SCENE);
    expect(reopened.sessions.get().sessions).toEqual([]);
  });

  it('indents the files so that a person can read them', async () => {
    await openTestWorld(inFolder());

    expect(await readFile(inFolder('default', 'world.json'), 'utf8')).toContain('\n  "participants"');
  });
});
