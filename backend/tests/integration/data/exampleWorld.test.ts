import { mkdir, readdir } from 'node:fs/promises';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createExampleWorld } from '../../../src/data/exampleWorld.js';
import * as jsonFile from '../../../src/data/jsonFile.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';

vi.mock('../../../src/data/jsonFile.js', { spy: true });

describe('createExampleWorld', () => {
  const inFolder = useTemporaryFolder();

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('shows the world only when it is complete', async () => {
    const move = vi.mocked(jsonFile.moveIntoPlace);

    await createExampleWorld(inFolder('default'));

    const [temporaryPath = ''] = move.mock.lastCall ?? [];
    expect(temporaryPath).toMatch(/default\.[0-9a-f-]{36}\.tmp$/);
    expect(vi.mocked(jsonFile.writeJsonAtomically).mock.calls.every(([path]) => path.startsWith(temporaryPath))).toBe(true);
    expect((await readdir(inFolder('default'))).sort()).toEqual(['assets', 'scene.json', 'sessions.json', 'world.json']);
  });

  it('leaves nothing behind when it fails', async () => {
    vi.mocked(jsonFile.moveIntoPlace).mockRejectedValue(new Error('disk full'));

    await expect(createExampleWorld(inFolder('default'))).rejects.toThrow('disk full');
    expect(await readdir(inFolder())).toEqual([]);
  });

  it('never replaces a folder with content', async () => {
    await mkdir(inFolder('default', 'mine'), { recursive: true });

    await expect(createExampleWorld(inFolder('default'))).rejects.toThrow('ENOTEMPTY');
    expect(await readdir(inFolder())).toEqual(['default']);
    expect(await readdir(inFolder('default'))).toEqual(['mine']);
  });
});
