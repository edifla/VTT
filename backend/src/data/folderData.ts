import { readdir, rm } from 'node:fs/promises';
import { logger } from '../config/logger.js';
import { hasCode } from './jsonFile.js';

const REMOVAL_RETRIES = 3;

export async function listFolder(path: string): Promise<string[]> {
  return readdir(path).catch((error: unknown) => {
    if (hasCode(error, ['ENOENT'])) return [];
    throw error;
  });
}

export async function removeOrReport(path: string): Promise<void> {
  try {
    await rm(path, { recursive: true, force: true, maxRetries: REMOVAL_RETRIES });
  } catch (error) {
    logger.error(`Could not delete ${path}. The world is not affected, and the server will try again next time.`, error);
  }
}
