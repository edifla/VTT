import { once } from 'node:events';
import { createServer } from 'node:net';
import type { Server } from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { findFreePort } from '../support/findFreePort.js';

describe('server startup failure', () => {
  let exit: MockInstance<typeof process.exit>;
  let output: MockInstance<typeof console.error>;
  let otherProgram: Server | undefined;

  beforeEach(() => {
    vi.resetModules();
    output = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
  });

  afterEach(() => {
    otherProgram?.close();
    process.removeAllListeners('SIGINT');
    process.removeAllListeners('SIGTERM');
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('suggests another port, without a stack trace, when the port is in use', async () => {
    const port = await findFreePort();
    otherProgram = createServer().listen(port, '0.0.0.0');
    await once(otherProgram, 'listening');
    vi.stubEnv('PORT', String(port));

    await import('../../src/server.js');

    expect(output).toHaveBeenLastCalledWith(expect.stringMatching(/port is already in use.*change PORT/), '');
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('explains an invalid port without a stack trace', async () => {
    vi.stubEnv('PORT', 'abc');

    await import('../../src/server.js');

    expect(output).toHaveBeenLastCalledWith(expect.stringMatching(/PORT must be an integer.*"abc"/), '');
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });
});
