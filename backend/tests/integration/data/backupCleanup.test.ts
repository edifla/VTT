import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../../src/config/logger.js';
import { createBackup } from '../../../src/data/backupData.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';

vi.mock('node:fs/promises', { spy: true });

describe('backup cleanup', () => {
  const inFolder = useTemporaryFolder();

  afterEach(() => {
    vi.restoreAllMocks();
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
