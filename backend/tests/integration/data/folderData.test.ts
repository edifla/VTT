import { writeFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { listFolder } from '../../../src/data/folderData.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';

describe('listFolder', () => {
  const inFolder = useTemporaryFolder();

  it('finds nothing in a folder that does not exist', async () => {
    expect(await listFolder(inFolder('missing'))).toEqual([]);
  });

  it('does not take a folder that cannot be read as empty', async () => {
    await writeFile(inFolder('default'), 'mine');

    await expect(listFolder(inFolder('default'))).rejects.toThrow('ENOTDIR');
  });
});
