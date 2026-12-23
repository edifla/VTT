import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { moveIntoPlace } from './jsonFile.js';

const BACKUP_FOLDER = 'backups';
const KEPT_BACKUPS = 10;
const BACKUP_NAME = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;

async function listBackups(folder: string): Promise<string[]> {
  await mkdir(folder, { recursive: true });
  const names = await readdir(folder);
  return names.filter((name) => BACKUP_NAME.test(name)).sort();
}

export async function findLatestBackup(worldPath: string): Promise<string | null> {
  const folder = join(worldPath, BACKUP_FOLDER);
  const latest = (await listBackups(folder)).at(-1);
  return latest ? join(folder, latest) : null;
}

export async function createBackup(worldPath: string, files: readonly string[]): Promise<void> {
  const folder = join(worldPath, BACKUP_FOLDER);
  const name = new Date().toISOString().replaceAll(/[:.]/g, '-');
  const temporaryPath = join(folder, `${name}.tmp`);
  await mkdir(temporaryPath, { recursive: true });
  await Promise.all(files.map((file) => copyFile(join(worldPath, file), join(temporaryPath, file))));
  await moveIntoPlace(temporaryPath, join(folder, name));
  const expired = (await listBackups(folder)).slice(0, -KEPT_BACKUPS);
  await Promise.all(expired.map((backup) => rm(join(folder, backup), { recursive: true })));
}
