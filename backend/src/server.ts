import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app.js';
import { loadEnvironment } from './config/environment.js';
import { logger } from './config/logger.js';
import { holdPort } from './config/portReservation.js';
import { registerShutdown } from './config/shutdown.js';
import { exitAfterStartupFailure } from './config/startupFailure.js';
import { openWorld, saveWorld } from './data/worldData.js';
import { createServices } from './services/createServices.js';
import type { PreparedServer } from './types/PreparedServer.js';

const ALL_INTERFACES = '0.0.0.0';
const INTERFACE_PATH = fileURLToPath(new URL('../../frontend/dist', import.meta.url));

async function prepareServer(worldsPath: string): Promise<PreparedServer> {
  const world = await openWorld(worldsPath);
  const services = createServices(world);
  const server = await buildApp({ interfacePath: INTERFACE_PATH, services });
  server.addHook('onClose', () => saveWorld(world));
  return { server, setup: services.setup };
}

async function startServer(): Promise<FastifyInstance> {
  const { port, worldsPath } = loadEnvironment();
  const address = { port, host: ALL_INTERFACES };
  const { server, setup } = await holdPort(address, () => prepareServer(worldsPath));
  registerShutdown(server);
  await server.listen(address);
  logger.info(`VTT is running at http://localhost:${port}`);
  if (setup.isNeeded()) {
    logger.info(`Set the GM password on this computer: http://localhost:${port}/#setup=${setup.code}`);
  }
  return server;
}

export const app = await startServer().catch(exitAfterStartupFailure);
