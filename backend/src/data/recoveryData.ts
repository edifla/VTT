import { basename, dirname, join } from 'node:path';
import { StartupError } from '../config/StartupError.js';
import type { JsonFile } from '../types/JsonFile.js';
import { listBackups } from './backupData.js';
import { readJson } from './jsonFile.js';

async function isUsable<T extends object>(file: JsonFile<T>): Promise<boolean> {
  return readJson(file).then((value) => value !== null, () => false);
}

async function findUsableCopy<T extends object>({ path, schema }: JsonFile<T>): Promise<string | null> {
  for (const backup of await listBackups(dirname(path))) {
    const copy = join(backup, basename(path));
    if (await isUsable({ path: copy, schema })) return copy;
  }
  return null;
}

async function createAdvice<T extends object>(file: JsonFile<T>, isReplaceable: boolean): Promise<string> {
  const copy = await findUsableCopy(file);
  if (copy) return `To recover, copy ${copy} to ${file.path} and start again.`;
  if (isReplaceable) {
    return `No backup has this file. Delete ${file.path} and start again: a new one is created, and everyone signs in again.`;
  }
  return `No backup has this file. Put your own copy of it there or, to begin a new world, move the folder ${dirname(file.path)} to another place. Then start again.`;
}

export async function explainFailure<T extends object>(file: JsonFile<T>, isReplaceable: boolean): Promise<StartupError> {
  const advice = await createAdvice(file, isReplaceable);
  return new StartupError(`${file.path} is missing or damaged. Nothing was changed. ${advice}`);
}
