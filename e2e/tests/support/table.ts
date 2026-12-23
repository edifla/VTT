import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test as base } from '@playwright/test';

const SERVER_FILE = fileURLToPath(new URL('../../../backend/dist/server.js', import.meta.url));
const SETUP_ADDRESS = /http:\/\/localhost:\d+\/#setup=\S+/;

type Table = { address: string; setupAddress: string };

async function findFreePort(): Promise<number> {
  const server = createServer().listen(0);
  await once(server, 'listening');
  const address = server.address();
  server.close();
  await once(server, 'close');
  if (address === null || typeof address === 'string') throw new Error('No port available');
  return address.port;
}

async function readSetupAddress(server: ChildProcess): Promise<string> {
  let output = '';
  for await (const chunk of server.stdout ?? []) {
    output += String(chunk);
    const setupAddress = SETUP_ADDRESS.exec(output)?.at(0);
    if (setupAddress) return setupAddress;
  }
  throw new Error(`The server stopped before showing the setup address: ${output}`);
}

export const test = base.extend<{ table: Table }>({
  table: async ({ browserName }, use) => {
    const worldsPath = await mkdtemp(join(tmpdir(), `vtt-${browserName}-`));
    const env = { PORT: String(await findFreePort()), WORLDS_PATH: worldsPath };
    const server = spawn(process.execPath, [SERVER_FILE], { env, stdio: ['ignore', 'pipe', 'inherit'] });
    const setupAddress = await readSetupAddress(server);
    await use({ setupAddress, address: new URL(setupAddress).origin });
    server.kill();
    await once(server, 'exit');
    await rm(worldsPath, { recursive: true });
  },
});
