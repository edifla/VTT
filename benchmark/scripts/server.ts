import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const SERVER_FILE = fileURLToPath(new URL('../../backend/dist/server.js', import.meta.url));

export async function startServer(): Promise<ChildProcess> {
  const server = spawn(process.execPath, [SERVER_FILE], { stdio: ['ignore', 'pipe', 'inherit'] });
  const started = once(server.stdout, 'data');
  const stopped = once(server, 'exit').then(() => {
    throw new Error('The VTT server stopped. Close any other VTT and try again.');
  });
  await Promise.race([started, stopped]);
  stopped.catch(() => undefined);
  return server;
}
