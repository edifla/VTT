import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadEnvironment, parseEnvironment } from '../../src/config/environment.js';

const REPOSITORY_ROOT = fileURLToPath(new URL('../../..', import.meta.url));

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

describe('worlds folder', () => {
  it('is inside the repository by default', () => {
    expect(parseEnvironment({}).worldsPath).toBe(join(REPOSITORY_ROOT, 'worlds'));
  });

  it('is relative to the repository, wherever the server is started', () => {
    expect(parseEnvironment({ WORLDS_PATH: 'campaigns/2026' }).worldsPath).toBe(join(REPOSITORY_ROOT, 'campaigns/2026'));
  });

  it('can be an absolute path', () => {
    expect(parseEnvironment({ WORLDS_PATH: tmpdir() }).worldsPath).toBe(tmpdir());
  });

  it('cannot be empty', () => {
    expect(() => parseEnvironment({ WORLDS_PATH: ' ' })).toThrow('WORLDS_PATH cannot be empty');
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
