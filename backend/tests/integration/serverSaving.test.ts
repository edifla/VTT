import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openWorld } from '../../src/data/worldData.js';
import { GM } from '../support/participants.js';
import { findFreePort } from '../support/findFreePort.js';
import { useTemporaryFolder } from '../support/temporaryFolder.js';

describe('server shutdown', () => {
  const inFolder = useTemporaryFolder();
  let app: FastifyInstance | undefined;

  afterEach(async () => {
    await app?.close();
    process.removeAllListeners('SIGINT');
    process.removeAllListeners('SIGTERM');
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('saves pending changes before it ends', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubEnv('PORT', String(await findFreePort()));
    vi.stubEnv('WORLDS_PATH', inFolder());
    const world = await openWorld(inFolder());
    vi.doMock('../../src/data/worldData.js', async (importOriginal) => ({
      ...(await importOriginal<object>()),
      openWorld: () => Promise.resolve(world),
    }));
    ({ app } = await import('../../src/server.js'));
    world.participants.set({ schemaVersion: 1, participants: [GM] });

    await app.close();

    const reopened = await openWorld(inFolder());
    expect(reopened.participants.get().participants).toEqual([GM]);
  });
});
