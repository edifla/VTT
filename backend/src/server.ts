import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app.js';
import { loadEnvironment } from './config/environment.js';
import { logger } from './config/logger.js';
import { holdPort } from './config/portReservation.js';
import { registerShutdown } from './config/shutdown.js';
import { exitAfterStartupFailure } from './config/startupFailure.js';
import { openWorld, saveWorld } from './data/worldData.js';

const ALL_INTERFACES = '0.0.0.0';
const INTERFACE_PATH = fileURLToPath(new URL('../../frontend/dist', import.meta.url));

async function prepareServer(worldsPath: string): Promise<FastifyInstance> {
  const world = await openWorld(worldsPath);
  const server = await buildApp({ interfacePath: INTERFACE_PATH });
  server.addHook('onClose', () => saveWorld(world));
  return server;
}

async function startServer(): Promise<FastifyInstance> {
  const { port, worldsPath } = loadEnvironment();
  const address = { port, host: ALL_INTERFACES };
  const server = await holdPort(address, () => prepareServer(worldsPath));
  registerShutdown(server);
  await server.listen(address);
  logger.info(`VTT is running at http://localhost:${port}`);
  return server;
}

export const app = await startServer().catch(exitAfterStartupFailure);
