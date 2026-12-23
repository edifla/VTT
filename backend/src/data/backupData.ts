import { copyFile, mkdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { listFolder, removeOrReport } from './folderData.js';
import { moveIntoPlace } from './jsonFile.js';

const BACKUP_FOLDER = 'backups';
const UNFINISHED = '.tmp';
const KEPT_BACKUPS = 10;
const BACKUP_NAME = /^(\d{4}-\d{2}-\d{2}T\d{2})-(\d{2})-(\d{2})-(\d{3}Z)$/;

function readTime(name: string): number {
  return Date.parse(name.replace(BACKUP_NAME, '$1:$2:$3.$4'));
}

function isBackup(name: string): boolean {
  return BACKUP_NAME.test(name) && !Number.isNaN(readTime(name));
}

function createName(latest: string | undefined): string {
  const time = latest ? Math.max(Date.now(), readTime(latest) + 1) : Date.now();
  return new Date(time).toISOString().replaceAll(/[:.]/g, '-');
}

async function listNames(folder: string): Promise<string[]> {
  return (await listFolder(folder)).filter(isBackup).sort();
}

export async function listUnfinishedBackups(worldPath: string): Promise<string[]> {
  const folder = join(worldPath, BACKUP_FOLDER);
  const names = (await listFolder(folder)).filter((name) => name.endsWith(UNFINISHED) && isBackup(basename(name, UNFINISHED)));
  return names.map((name) => join(folder, name));
}

export async function listBackups(worldPath: string): Promise<string[]> {
  const folder = join(worldPath, BACKUP_FOLDER);
  return (await listNames(folder)).reverse().map((name) => join(folder, name));
}

export async function createBackup(worldPath: string, files: readonly string[]): Promise<void> {
  const folder = join(worldPath, BACKUP_FOLDER);
  const name = createName((await listNames(folder)).at(-1));
  const temporaryPath = join(folder, `${name}${UNFINISHED}`);
  try {
    await mkdir(temporaryPath, { recursive: true });
    await Promise.all(files.map((file) => copyFile(join(worldPath, file), join(temporaryPath, file))));
    await moveIntoPlace(temporaryPath, join(folder, name));
  } catch (error) {
    await removeOrReport(temporaryPath);
    throw error;
  }
  const expired = (await listBackups(worldPath)).slice(KEPT_BACKUPS);
  await Promise.all(expired.map(removeOrReport));
}
