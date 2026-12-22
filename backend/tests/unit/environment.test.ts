import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadEnvironment, parseEnvironment } from '../../src/config/environment.js';

describe('parseEnvironment', () => {
  it('uses the default port when none is set', () => {
    const variables = {};

    const environment = parseEnvironment(variables);

    expect(environment.port).toBe(3000);
  });

  it.each(['1', '8080', '65535'])('accepts port %s', (value) => {
    const variables = { PORT: value };

    const environment = parseEnvironment(variables);

    expect(environment.port).toBe(Number(value));
  });

  it.each(['', '0', '65536', '80.5', 'abc'])('rejects "%s" as a port', (value) => {
    const variables = { PORT: value };

    const parse = () => parseEnvironment(variables);

    expect(parse).toThrow(/PORT must be an integer/);
  });
});

describe('loadEnvironment', () => {
  let folder = '';

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'vtt-environment-'));
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(folder, { recursive: true });
  });

  it('reads the port from the given file', async () => {
    const path = join(folder, '.env');
    await writeFile(path, 'PORT=4321\n');
    vi.stubEnv('PORT', undefined);

    const environment = loadEnvironment(path);

    expect(environment.port).toBe(4321);
  });
});
