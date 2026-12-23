import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createBackup, listBackups } from '../../../src/data/backupData.js';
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
    expect(await listBackups(inFolder())).toEqual([]);
  });

  it('copies the files to a folder with the date', async () => {
    await createBackup(inFolder(), ['world.json']);

    const backups = await listBackups(inFolder());

    expect(backups).toEqual([inFolder('backups', '2026-12-22T20-00-00-000Z')]);
    expect(await readFile(inFolder('backups', '2026-12-22T20-00-00-000Z', 'world.json'), 'utf8')).toBe('first');
  });

  it('keeps the 10 most recent', async () => {
    await createBackups(12);

    const names = await readdir(inFolder('backups'));

    expect(names).toHaveLength(10);
    expect(names.sort().at(0)).toBe('2026-12-22T20-03-00-000Z');
    expect(names.at(-1)).toBe('2026-12-22T20-12-00-000Z');
  });

  it('keeps the new backup as the latest when the clock goes back', async () => {
    await createBackups(10);
    vi.setSystemTime(new Date('2020-01-01T00:00:00.000Z'));
    await writeFile(inFolder('world.json'), 'newest');

    await createBackup(inFolder(), ['world.json']);

    const [latest = '', ...older] = await listBackups(inFolder());
    expect(latest).toBe(inFolder('backups', '2026-12-22T20-10-00-001Z'));
    expect(await readFile(join(latest, 'world.json'), 'utf8')).toBe('newest');
    expect(older).toHaveLength(9);
  });

  it.each(['antes da batalha', '2026-99-99T20-00-00-000Z'])('never deletes %s, which it did not create', async (name) => {
    await mkdir(inFolder('backups', name), { recursive: true });

    await createBackups(11);

    expect(await readdir(inFolder('backups'))).toContain(name);
  });

  it('does not take an unfinished copy as a backup', async () => {
    const backup = createBackup(inFolder(), ['world.json', 'missing.json']);

    await expect(backup).rejects.toThrow('ENOENT');
    expect(await listBackups(inFolder())).toEqual([]);
  });
});
