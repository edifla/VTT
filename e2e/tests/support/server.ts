import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const SERVER_FILE = fileURLToPath(new URL('../../../backend/dist/server.js', import.meta.url));

export type ServerEnvironment = { PORT: string; WORLDS_PATH: string };

export async function startServer(env: ServerEnvironment, ready: RegExp): Promise<{ server: ChildProcess; text: string }> {
  const server = spawn(process.execPath, [SERVER_FILE], { env, stdio: ['ignore', 'pipe', 'inherit'] });
  let output = '';
  return new Promise((resolve, reject) => {
    server.stdout.on('data', (chunk: Buffer) => {
      output += String(chunk);
      const text = ready.exec(output)?.at(0);
      if (text) resolve({ server, text });
    });
    server.once('exit', () => { reject(new Error(`The server stopped before it was ready: ${output}`)); });
  });
}

export async function stopServer(server: ChildProcess): Promise<number | null> {
  const exit = once(server, 'exit');
  server.kill('SIGTERM');
  await exit;
  return server.exitCode;
}
