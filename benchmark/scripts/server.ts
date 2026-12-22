import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const SERVER_FILE = fileURLToPath(new URL('../../backend/dist/server.js', import.meta.url));

export async function startServer(serverFile = SERVER_FILE): Promise<ChildProcess> {
  const server = spawn(process.execPath, [serverFile], { stdio: ['ignore', 'pipe', 'inherit'] });
  process.once('exit', () => server.kill());
  const started = once(server.stdout, 'data');
  const stopped = once(server, 'exit').then(() => {
    throw new Error('The VTT server stopped. Close any other VTT and try again.');
  });
  await Promise.race([started, stopped]);
  stopped.catch(() => undefined);
  return server;
}

export async function stopServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const stopped = once(server, 'exit');
  server.kill();
  await stopped;
}
