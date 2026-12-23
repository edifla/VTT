import { fileURLToPath } from 'node:url';
import type { DotenvConfigOptions } from 'dotenv';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { findFreePort } from '../support/findFreePort.js';
import { useTemporaryFolder } from '../support/temporaryFolder.js';
import { registerServerWorlds } from '../support/testWorld.js';

const ENVIRONMENT_FILE = fileURLToPath(new URL('../../../.env', import.meta.url));

describe('server', () => {
  const inFolder = useTemporaryFolder();
  let app: FastifyInstance | undefined;
  let output: MockInstance<typeof console.log>;

  beforeEach(() => {
    vi.resetModules();
    registerServerWorlds();
    vi.stubEnv('WORLDS_PATH', inFolder());
    output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    vi.useRealTimers();
    await app?.close();
    process.removeAllListeners('SIGINT');
    process.removeAllListeners('SIGTERM');
    vi.doUnmock('dotenv');
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('listens on the configured port and shows its address', async () => {
    const port = await findFreePort();
    vi.stubEnv('PORT', String(port));

    ({ app } = await import('../../src/server.js'));
    const response = await fetch(`http://localhost:${port}/unknown`);

    expect(response.status).toBe(404);
    expect(output).toHaveBeenCalledWith(expect.stringContaining(`VTT is running at http://localhost:${port}`));
  });

  it('accepts connections from other machines on the network', async () => {
    vi.stubEnv('PORT', String(await findFreePort()));

    ({ app } = await import('../../src/server.js'));

    expect(app.server.address()).toMatchObject({ address: '0.0.0.0' });
  });

  it('uses the port set in the .env file at the repository root', async () => {
    const port = await findFreePort();
    vi.stubEnv('PORT', undefined);
    vi.doMock('dotenv', () => ({
      config: ({ path }: DotenvConfigOptions) => path === ENVIRONMENT_FILE && vi.stubEnv('PORT', String(port)),
    }));

    ({ app } = await import('../../src/server.js'));

    expect(app.server.address()).toMatchObject({ port });
  });

  it.each(['SIGINT', 'SIGTERM'] as const)('stops listening and exits on %s', async (signal) => {
    vi.stubEnv('PORT', String(await findFreePort()));
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
    ({ app } = await import('../../src/server.js'));
    vi.useFakeTimers({ toFake: ['setTimeout'] });

    process.emit(signal);

    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(0));
    expect(app.server.listening).toBe(false);
  });
});
