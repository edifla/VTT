import { setupRequestSchema } from '@vtt/shared';
import type { FastifyInstance } from 'fastify';
import type { Services } from '../types/Services.js';
import { parseInput } from './requestInput.js';
import { readSessionToken, setSessionCookie } from './sessionCookie.js';

const NO_CONTENT = 204;

export function registerSetupRoutes(app: FastifyInstance, { setup }: Services): void {
  app.post('/api/setup', async (request, reply) => {
    const input = parseInput(setupRequestSchema, request.body);
    const token = await setup.createGm({ ...input, address: request.ip, currentToken: readSessionToken(request) });
    setSessionCookie(reply, token);
    return reply.status(NO_CONTENT).send();
  });
}
