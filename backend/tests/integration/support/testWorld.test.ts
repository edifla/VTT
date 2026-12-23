import { mkdir, readFile, rm } from 'node:fs/promises';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../../src/config/logger.js';
import { GM } from '../../support/participants.js';
import { useTemporaryFolder } from '../../support/temporaryFolder.js';
import { finishWrites, openTestWorld } from '../../support/testWorld.js';

describe('finishWrites', () => {
  const inFolder = useTemporaryFolder();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports a write that fails and finishes the others', async () => {
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    const blocked = await openTestWorld(inFolder('blocked'));
    const healthy = await openTestWorld(inFolder('healthy'));
    [blocked, healthy].forEach(({ participants }) => { participants.set({ schemaVersion: 1, participants: [GM] }); });
    await rm(inFolder('blocked', 'default', 'world.json'));
    await mkdir(inFolder('blocked', 'default', 'world.json', 'content'), { recursive: true });

    await finishWrites();

    expect(logError).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('cleanup'), expect.any(AggregateError));
    expect(await readFile(inFolder('healthy', 'default', 'world.json'), 'utf8')).toContain(GM.name);
  });
});
