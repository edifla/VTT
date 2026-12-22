import { existsSync } from 'node:fs';
import fastifyStatic from '@fastify/static';
import { fastify } from 'fastify';
import type { FastifyInstance } from 'fastify';
import { logger } from './config/logger.js';
import type { ServerOptions } from './types/ServerOptions.js';

export async function buildApp({ interfacePath }: ServerOptions): Promise<FastifyInstance> {
  const app = fastify();
  if (!existsSync(interfacePath)) {
    logger.error(`Interface not found at ${interfacePath}. Run "npm run build" to create it.`);
    return app;
  }
  await app.register(fastifyStatic, { root: interfacePath });
  return app;
}
