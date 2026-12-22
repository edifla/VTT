import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../src/config/logger.js';
import { findFreePort } from '../support/findFreePort.js';

describe('server', () => {
  let app: FastifyInstance | undefined;

  afterEach(async () => {
    await app?.close();
    process.removeAllListeners('SIGINT');
    process.removeAllListeners('SIGTERM');
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('listens on the configured port and shows its address', async () => {
    const port = await findFreePort();
    const logInfo = vi.spyOn(logger, 'info').mockImplementation(() => undefined);
    vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    vi.stubEnv('PORT', String(port));

    ({ app } = await import('../../src/server.js'));
    const response = await fetch(`http://localhost:${port}/unknown`);

    expect(response.status).toBe(404);
    expect(logInfo).toHaveBeenCalledWith(`VTT is running at http://localhost:${port}`);
  });
});
