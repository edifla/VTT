import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test as base } from '@playwright/test';
import { startServer, stopServer } from './server.js';

const SETUP_ADDRESS = /http:\/\/localhost:\d+\/#setup=\S+/;
const RUNNING = /VTT is running/;

type Table = {
  address: string;
  setupAddress: string;
  stop: () => Promise<number | null>;
  start: () => Promise<void>;
};

async function findFreePort(): Promise<number> {
  const server = createServer().listen(0);
  await once(server, 'listening');
  const address = server.address();
  server.close();
  await once(server, 'close');
  if (address === null || typeof address === 'string') throw new Error('No port available');
  return address.port;
}

export const test = base.extend<{ table: Table }>({
  table: async ({ browserName }, use) => {
    const worldsPath = await mkdtemp(join(tmpdir(), `vtt-${browserName}-`));
    const env = { PORT: String(await findFreePort()), WORLDS_PATH: worldsPath };
    const first = await startServer(env, SETUP_ADDRESS);
    const setupAddress = first.text;
    let { server } = first;
    await use({
      setupAddress,
      address: new URL(setupAddress).origin,
      stop: () => stopServer(server),
      async start() { ({ server } = await startServer(env, RUNNING)); },
    });
    if (server.exitCode === null) await stopServer(server);
    await rm(worldsPath, { recursive: true });
  },
});
