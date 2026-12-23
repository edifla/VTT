import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach } from 'vitest';
import { finishWrites } from './testWorld.js';

export function useTemporaryFolder(): (...segments: string[]) => string {
  let folder = '';
  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'vtt-test-'));
  });
  afterEach(async () => {
    await finishWrites();
    await rm(folder, { recursive: true, force: true });
  });
  return (...segments) => join(folder, ...segments);
}
