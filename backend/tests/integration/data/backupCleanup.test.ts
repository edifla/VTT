import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../../src/config/logger.js';
import { createBackup } from '../../../src/data/backupData.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { openTestWorld } from '../../support/testWorld.js';

vi.mock('node:fs/promises', { spy: true });

describe('backup cleanup', () => {
  const inFolder = useTemporaryFolder();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('leaves nothing behind when the copy fails', async () => {
    await writeFile(inFolder('world.json'), 'content');

    const backup = createBackup(inFolder(), ['world.json', 'missing.json']);

    await expect(backup).rejects.toThrow('missing.json');
    expect(await readdir(inFolder('backups'))).toEqual([]);
  });

  it('leaves nothing behind when the finished copy cannot be put in place', async () => {
    await writeFile(inFolder('world.json'), 'content');
    vi.mocked(rename).mockRejectedValueOnce(new Error('ENOSPC'));

    const backup = createBackup(inFolder(), ['world.json']);

    await expect(backup).rejects.toThrow('ENOSPC');
    expect(await readdir(inFolder('backups'))).toEqual([]);
  });

  it('removes an interrupted backup at the next start, and nothing else', async () => {
    await openTestWorld(inFolder());
    const others = ['notes.tmp', '2026-13-45T99-99-99-999Z.tmp'];
    const names = ['2026-01-01T20-00-00-000Z.tmp', ...others];
    await Promise.all(names.map((name) => mkdir(inFolder('default', 'backups', name))));

    await openTestWorld(inFolder());

    const left = (await readdir(inFolder('default', 'backups'))).filter((name) => name.endsWith('.tmp'));
    expect(left.sort()).toEqual(others.sort());
  });

  it('reports an old backup that cannot be deleted and goes on', async () => {
    const names = Array.from({ length: 10 }, (_, index) => `2026-01-01T20-00-00-00${index}Z`);
    await Promise.all(names.map((name) => mkdir(inFolder('backups', name), { recursive: true })));
    await writeFile(inFolder('world.json'), 'content');
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    vi.mocked(rm).mockRejectedValueOnce(new Error('EACCES'));

    await createBackup(inFolder(), ['world.json']);

    const oldest = inFolder('backups', '2026-01-01T20-00-00-000Z');
    expect(rm).toHaveBeenCalledExactlyOnceWith(oldest, expect.objectContaining({ maxRetries: 3 }));
    expect(logError).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(oldest), expect.any(Error));
    expect(await readdir(inFolder('backups'))).toHaveLength(11);
  });
});
