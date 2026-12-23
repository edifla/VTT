import { randomUUID } from 'node:crypto';
import { open, readFile, rename, rm } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import type { JsonFile } from '../types/JsonFile.js';

const RENAME_ATTEMPTS = 6;
const RETRY_DELAY_MS = 100;
const INDENTATION = 2;
const BUSY_FILE_CODES = ['EPERM', 'EACCES', 'EBUSY'];

export class DamagedFileError extends Error {}

export function hasCode(error: unknown, codes: readonly string[]): boolean {
  return error instanceof Error && 'code' in error && codes.includes(String(error.code));
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export async function readJson<T extends object>({ path, schema }: JsonFile<T>): Promise<T | null> {
  const text = await readFile(path, 'utf8').catch((error: unknown) => {
    if (hasCode(error, ['ENOENT'])) return null;
    throw error;
  });
  if (text === null) return null;
  const result = schema.safeParse(parseJson(text));
  if (!result.success) throw new DamagedFileError(path, { cause: result.error });
  return result.data;
}

export async function moveIntoPlace(from: string, to: string, attempts = RENAME_ATTEMPTS): Promise<void> {
  try {
    await rename(from, to);
  } catch (error) {
    if (attempts <= 1 || !hasCode(error, BUSY_FILE_CODES)) throw error;
    await wait(RETRY_DELAY_MS);
    await moveIntoPlace(from, to, attempts - 1);
  }
}

async function writeToDisk(path: string, text: string): Promise<void> {
  const file = await open(path, 'wx');
  try {
    await file.writeFile(text, 'utf8');
    await file.sync();
  } finally {
    await file.close();
  }
}

export async function writeJsonAtomically(path: string, value: object): Promise<void> {
  const temporaryPath = `${path}.${randomUUID()}.tmp`;
  try {
    await writeToDisk(temporaryPath, JSON.stringify(value, null, INDENTATION));
    await moveIntoPlace(temporaryPath, path);
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }
}
