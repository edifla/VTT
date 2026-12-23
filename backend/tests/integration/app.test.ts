import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app.js';
import { logger } from '../../src/config/logger.js';
import { createServices } from '../../src/services/createServices.js';
import { createMemoryWorld } from '../support/memoryWorld.js';

describe('buildApp', () => {
  const services = createServices(createMemoryWorld());
  let folder = '';

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'vtt-app-'));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(folder, { recursive: true });
  });

  it('serves the built interface', async () => {
    await writeFile(join(folder, 'index.html'), '<title>VTT</title>');
    const app = await buildApp({ interfacePath: folder, services });

    const response = await app.inject('/');

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe('<title>VTT</title>');
  });

  it('does not serve files outside the interface folder', async () => {
    const interfacePath = await mkdtemp(join(folder, 'interface-'));
    await writeFile(join(folder, 'secret.txt'), 'secret');
    const app = await buildApp({ interfacePath, services });

    const response = await app.inject('/..%2Fsecret.txt');

    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(response.body).not.toBe('secret');
  });

  it('explains how to build the interface when it is missing', async () => {
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    const interfacePath = join(folder, 'missing');

    const app = await buildApp({ interfacePath, services });

    expect(logError).toHaveBeenCalledWith(expect.stringContaining('npm run build'));
    expect((await app.inject('/')).statusCode).toBe(404);
  });
});
