import { existsSync } from 'node:fs';
import fastifyCookie from '@fastify/cookie';
import fastifyStatic from '@fastify/static';
import { fastify } from 'fastify';
import type { FastifyInstance } from 'fastify';
import { logger } from './config/logger.js';
import { registerAssetRoutes } from './routes/assetRoutes.js';
import { registerEntryRoutes } from './routes/entryRoutes.js';
import { handleError } from './routes/errorHandler.js';
import { registerPlayerRoutes } from './routes/playerRoutes.js';
import { registerSessionRoutes } from './routes/sessionRoutes.js';
import { registerSetupRoutes } from './routes/setupRoutes.js';
import { registerTableSocket } from './sockets/tableSocket.js';
import type { ServerOptions } from './types/ServerOptions.js';

export async function buildApp({ interfacePath, services }: ServerOptions): Promise<FastifyInstance> {
  const app = fastify();
  app.setErrorHandler(handleError);
  await app.register(fastifyCookie);
  await registerTableSocket(app, services);
  registerEntryRoutes(app, services);
  registerSetupRoutes(app, services);
  registerSessionRoutes(app, services);
  await registerPlayerRoutes(app, services);
  await registerAssetRoutes(app, services);
  if (!existsSync(interfacePath)) {
    logger.error(`Interface not found at ${interfacePath}. Run "npm run build" to create it.`);
    return app;
  }
  await app.register(fastifyStatic, { root: interfacePath });
  return app;
}
