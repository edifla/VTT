import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SERVER_FILE = fileURLToPath(new URL('../../backend/dist/server.js', import.meta.url));
const ENVIRONMENT_FILE = '.env';
const REMOVAL_RETRIES = 5;

function createTemporaryWorlds(): string {
  const folder = mkdtempSync(join(tmpdir(), 'vtt-benchmark-'));
  writeFileSync(join(folder, ENVIRONMENT_FILE), `WORLDS_PATH=${folder}`);
  return folder;
}

function removeFolder(folder: string): void {
  rmSync(folder, { recursive: true, force: true, maxRetries: REMOVAL_RETRIES });
}

export async function startServer(serverFile = SERVER_FILE): Promise<ChildProcess> {
  const worlds = createTemporaryWorlds();
  const server = spawn(process.execPath, [`--env-file=${join(worlds, ENVIRONMENT_FILE)}`, serverFile], {
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  server.once('exit', () => { removeFolder(worlds); });
  process.once('exit', () => {
    server.kill();
    removeFolder(worlds);
  });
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
