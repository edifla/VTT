import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { EXAMPLE_SCENE } from '../../../src/data/exampleWorld.js';
import { openWorld, saveWorld } from '../../../src/data/worldData.js';
import { ANA, GM } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';

const SESSION = { tokenHash: 'hash', participantId: 'ana', expiresAt: '2027-01-21T20:00:00.000Z' };

describe('openWorld', () => {
  const inFolder = useTemporaryFolder();

  it('creates the example scene on the first start', async () => {
    const world = await openWorld(inFolder());

    expect(world.scene.get()).toEqual(EXAMPLE_SCENE);
    expect(world.participants.get().participants).toEqual([]);
    expect(await readdir(inFolder('default'))).toEqual(
      expect.arrayContaining(['assets', 'backups', 'scene.json', 'world.json']),
    );
  });

  it('includes the images of the example scene', async () => {
    await openWorld(inFolder());

    const images = [EXAMPLE_SCENE.backgroundUrl, ...EXAMPLE_SCENE.tokens.map(({ imageUrl }) => imageUrl)];

    const files = await readdir(inFolder('default', 'assets'));
    expect(files).toEqual(expect.arrayContaining(images.map((url) => url.replace('/world-assets/', ''))));
  });

  it('restores participants, tokens, lights and sessions', async () => {
    const world = await openWorld(inFolder());
    const scene = world.scene.get();
    const tokens = scene.tokens.map((token) => ({ ...token, position: { column: 1, row: 2 }, ownerId: 'ana' }));
    const changed = { ...scene, tokens, lights: scene.lights.map((light) => ({ ...light, isLit: false })) };
    world.participants.set({ schemaVersion: 1, participants: [GM, ANA] });
    world.scene.set(changed);
    world.sessions.set({ schemaVersion: 1, sessions: [SESSION] });
    await saveWorld(world);

    const reopened = await openWorld(inFolder());

    expect(reopened.scene.get()).toEqual(changed);
    expect(reopened.participants.get().participants).toEqual([GM, ANA]);
    expect(reopened.sessions.get().sessions).toEqual([SESSION]);
  });

  it('finishes a first start that was interrupted', async () => {
    await openWorld(inFolder());
    await rm(inFolder('default', 'world.json'));
    await rm(inFolder('default', 'backups'), { recursive: true });
    await writeFile(inFolder('default', 'world.json.1234.tmp'), '{');

    const world = await openWorld(inFolder());

    expect(world.scene.get()).toEqual(EXAMPLE_SCENE);
    expect(await readdir(inFolder('default'))).not.toContain('world.json.1234.tmp');
  });

  it('gives back to the GM what belonged to a player who is gone', async () => {
    const world = await openWorld(inFolder());
    const scene = world.scene.get();
    world.scene.set({ ...scene, tokens: scene.tokens.map((token) => ({ ...token, ownerId: 'gone' })) });
    world.sessions.set({ schemaVersion: 1, sessions: [{ ...SESSION, participantId: 'gone' }] });
    await saveWorld(world);

    const reopened = await openWorld(inFolder());

    expect(reopened.scene.get()).toEqual(EXAMPLE_SCENE);
    expect(reopened.sessions.get().sessions).toEqual([]);
  });

  it('indents the files so that a person can read them', async () => {
    await openWorld(inFolder());

    expect(await readFile(inFolder('default', 'world.json'), 'utf8')).toContain('\n  "participants"');
  });
});
