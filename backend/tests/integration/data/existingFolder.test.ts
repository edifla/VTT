import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { StartupError } from '../../../src/config/StartupError.js';
import { EXAMPLE_SCENE } from '../../../src/data/exampleWorld.js';
import { readFolder } from '../../support/readFolder.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

const ID = '3f0c1f7e-52b1-4c3e-9d57-0a4f6d1b2c3d';
const MY_SCENE = JSON.stringify({ ...EXAMPLE_SCENE, name: 'Minha campanha' });

describe('existing folder', () => {
  const inFolder = useTemporaryFolder();

  it.each([
    { content: 'a changed scene', file: 'scene.json', text: MY_SCENE },
    { content: 'a damaged scene', file: 'scene.json', text: '{' },
    { content: 'only an image', file: 'map.svg', text: '<svg>mine</svg>' },
    { content: 'an unfinished write', file: `world.json.${ID}.tmp`, text: '{' },
  ])('stays untouched with $content but no world.json', async ({ file, text }) => {
    await mkdir(inFolder('default', 'assets'), { recursive: true });
    await writeFile(inFolder('default', 'assets', 'map.svg'), '<svg>custom</svg>');
    await writeFile(inFolder('default', file), text);
    const before = await readFolder(inFolder());

    const open = openTestWorld(inFolder());

    await expect(open).rejects.toBeInstanceOf(StartupError);
    expect(await readFolder(inFolder())).toEqual(before);
  });

  it('receives the example when it is empty', async () => {
    await mkdir(inFolder('default'));

    const world = await openTestWorld(inFolder());

    expect(world.scene.get()).toEqual(EXAMPLE_SCENE);
  });

  it('starts over after a first start that was interrupted', async () => {
    await mkdir(inFolder(`default.${ID}.tmp`));
    await writeFile(inFolder(`default.${ID}.tmp`, 'scene.json'), MY_SCENE);

    const world = await openTestWorld(inFolder());

    expect(world.scene.get()).toEqual(EXAMPLE_SCENE);
    expect(await readdir(inFolder())).toEqual(['default']);
  });

  it('loses only the temporary files that the server creates', async () => {
    await openTestWorld(inFolder());
    const own = ['notes.tmp', 'world.json.old.tmp', `map.json.${ID}.tmp`, `scene.json.${ID}.tmp.bak`];
    await Promise.all(own.map((name) => writeFile(inFolder('default', name), 'mine')));
    await Promise.all(['default.old.tmp', `other.${ID}.tmp`].map((name) => mkdir(inFolder(name))));
    const before = await readdir(inFolder('default'));
    await writeFile(inFolder('default', `world.json.${ID}.tmp`), '{');

    await openTestWorld(inFolder());

    expect((await readdir(inFolder('default'))).sort()).toEqual(before.sort());
    expect((await readdir(inFolder())).sort()).toEqual(['default', 'default.old.tmp', `other.${ID}.tmp`]);
  });

  it('keeps unfinished writes when the world cannot be opened', async () => {
    await openTestWorld(inFolder());
    await rm(inFolder('default', 'scene.json'));
    await writeFile(inFolder('default', `scene.json.${ID}.tmp`), MY_SCENE);

    await expect(openTestWorld(inFolder())).rejects.toBeInstanceOf(StartupError);
    expect(await readdir(inFolder('default'))).toContain(`scene.json.${ID}.tmp`);
  });
});
