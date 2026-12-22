import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { startServer, stopServer } from '../../scripts/server.ts';

const RUNNING_SERVER = fileURLToPath(new URL('../support/runningServer.ts', import.meta.url));
const FAILING_SERVER = fileURLToPath(new URL('../support/failingServer.ts', import.meta.url));

function isRunning(processId = 0): boolean {
  try {
    return process.kill(processId, 0);
  } catch {
    return false;
  }
}

describe('benchmark server', () => {
  it('has already ended when stopServer finishes', async () => {
    const server = await startServer(RUNNING_SERVER);
    const wasRunning = isRunning(server.pid);

    await stopServer(server);

    expect(wasRunning).toBe(true);
    expect(isRunning(server.pid)).toBe(false);
  });

  it('does not wait for a server that has already ended', async () => {
    const server = await startServer(RUNNING_SERVER);
    server.kill();
    await once(server, 'exit');

    const stop = stopServer(server);

    await expect(stop).resolves.toBeUndefined();
  });

  it('ends together with the command', async () => {
    const server = await startServer(RUNNING_SERVER);
    const ended = once(server, 'exit');

    process.listeners('exit').at(-1)?.(0);

    await expect(ended).resolves.toEqual([null, 'SIGTERM']);
  });

  it('explains what to do when the server does not start', async () => {
    const start = startServer(FAILING_SERVER);

    await expect(start).rejects.toThrow('Close any other VTT and try again');
  });
});
