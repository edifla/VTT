import fastifyStatic from '@fastify/static';
import type { FastifyInstance } from 'fastify';
import { RequestError } from '../services/RequestError.js';
import type { Services } from '../types/Services.js';
import { readSessionToken } from './sessionCookie.js';

const ASSETS_PATH = '/world-assets/';
const NO_SCRIPTS = "default-src 'none'; style-src 'unsafe-inline'; sandbox";

export async function registerAssetRoutes(app: FastifyInstance, { sessions, assetsPath }: Services): Promise<void> {
  await app.register(async (group) => {
    group.addHook('onRequest', (request, _reply, next) => {
      if (!sessions.find(readSessionToken(request))) throw new RequestError({ code: 'NOT_AUTHENTICATED' });
      next();
    });
    await group.register(fastifyStatic, {
      root: assetsPath,
      prefix: ASSETS_PATH,
      decorateReply: false,
      index: false,
      setHeaders(reply) {
        void reply.header('Content-Security-Policy', NO_SCRIPTS);
        void reply.header('X-Content-Type-Options', 'nosniff');
      },
    });
  });
}
