import { readFile } from 'node:fs/promises';
import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { saveWorld } from '../../src/data/worldData.js';
import { findFreePort } from '../support/findFreePort.js';
import { GM } from '../support/participants.js';
import { useTemporaryFolder } from '../support/temporaryFolder.js';
import { finishWrites, openTestWorld, registerServerWorlds } from '../support/testWorld.js';

const SETUP_ADDRESS = /http:\/\/localhost:\d+\/#setup=([\w-]{22})$/;

describe('first setup in the terminal', () => {
  const inFolder = useTemporaryFolder();
  let app: FastifyInstance | undefined;
  let output: MockInstance<typeof console.log>;

  beforeEach(async () => {
    vi.resetModules();
    registerServerWorlds();
    vi.stubEnv('PORT', String(await findFreePort()));
    vi.stubEnv('WORLDS_PATH', inFolder());
    output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    await app?.close();
    process.removeAllListeners('SIGINT');
    process.removeAllListeners('SIGTERM');
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  function setPassword(server: FastifyInstance): Promise<LightMyRequestResponse> {
    const code = SETUP_ADDRESS.exec(output.mock.calls.flat().map(String).at(-1) ?? '')?.at(1);
    return server.inject({ method: 'POST', url: '/api/setup', payload: { code, password: 'tocha acesa' } });
  }

  it('shows an address whose code sets the GM password', async () => {
    ({ app } = await import('../../src/server.js'));

    const response = await setPassword(app);

    expect(response.statusCode).toBe(204);
  });

  it('includes the world opened by the server in the writes that the cleanup waits for', async () => {
    ({ app } = await import('../../src/server.js'));
    await setPassword(app);

    await finishWrites();

    expect(await readFile(inFolder('default', 'world.json'), 'utf8')).toContain('"role": "gm"');
  });

  it('shows no code when the GM already has a password', async () => {
    const world = await openTestWorld(inFolder());
    world.participants.set({ schemaVersion: 1, participants: [GM] });
    await saveWorld(world);

    ({ app } = await import('../../src/server.js'));

    expect(output.mock.calls.flat().join(' ')).not.toContain('setup');
  });
});
