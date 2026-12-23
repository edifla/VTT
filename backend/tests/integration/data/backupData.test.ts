import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createBackup, findLatestBackup } from '../../../src/data/backupData.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';

describe('backups', () => {
  const inFolder = useTemporaryFolder();

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-22T20:00:00.000Z') });
    await writeFile(inFolder('world.json'), 'first');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function createBackups(count: number): Promise<void> {
    for (let index = 0; index < count; index += 1) {
      vi.setSystemTime(Date.now() + 60_000);
      await createBackup(inFolder(), ['world.json']);
    }
  }

  it('finds no backup in a new world', async () => {
    expect(await findLatestBackup(inFolder())).toBeNull();
  });

  it('copies the files to a folder with the date', async () => {
    await createBackup(inFolder(), ['world.json']);

    const latest = await findLatestBackup(inFolder());

    expect(latest).toBe(inFolder('backups', '2026-12-22T20-00-00-000Z'));
    expect(await readFile(inFolder('backups', '2026-12-22T20-00-00-000Z', 'world.json'), 'utf8')).toBe('first');
  });

  it('keeps the 10 most recent', async () => {
    await createBackups(12);

    const names = await readdir(inFolder('backups'));

    expect(names).toHaveLength(10);
    expect(names.sort().at(0)).toBe('2026-12-22T20-03-00-000Z');
    expect(names.at(-1)).toBe('2026-12-22T20-12-00-000Z');
  });

  it('never deletes a folder that it did not create', async () => {
    await mkdir(inFolder('backups', 'antes da batalha'), { recursive: true });

    await createBackups(11);

    expect(await readdir(inFolder('backups'))).toContain('antes da batalha');
  });

  it('does not take an unfinished copy as a backup', async () => {
    const backup = createBackup(inFolder(), ['world.json', 'missing.json']);

    await expect(backup).rejects.toThrow('ENOENT');
    expect(await findLatestBackup(inFolder())).toBeNull();
  });
});
