import { currentParticipantSchema, loginRequestSchema } from '@vtt/shared';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { RequestError } from '../services/RequestError.js';
import type { Services } from '../types/Services.js';
import { parseInput } from './requestInput.js';
import { clearSessionCookie, readSessionToken, setSessionCookie } from './sessionCookie.js';

const NO_CONTENT = 204;

function registerLogin(app: FastifyInstance, { entry }: Services): void {
  app.post('/api/session', async (request, reply) => {
    const input = parseInput(loginRequestSchema, request.body);
    const attempt = { ...input, address: request.ip, currentToken: readSessionToken(request) };
    const { token, participant } = await entry.login(attempt);
    setSessionCookie(reply, token);
    return currentParticipantSchema.parse(participant);
  });
}

function registerCurrentSession(app: FastifyInstance, { sessions }: Services): void {
  app.get('/api/session', (request, reply) => {
    const token = readSessionToken(request);
    const participant = sessions.renew(token);
    if (!token || !participant) throw new RequestError({ code: 'NOT_AUTHENTICATED' });
    setSessionCookie(reply, token);
    const { id, name, role } = participant;
    return currentParticipantSchema.parse({ id, name, role });
  });
}

function registerLogout(app: FastifyInstance, { sessions }: Services): void {
  app.delete('/api/session', (request: FastifyRequest, reply: FastifyReply) => {
    const token = readSessionToken(request);
    if (!sessions.find(token)) throw new RequestError({ code: 'NOT_AUTHENTICATED' });
    sessions.end(token);
    clearSessionCookie(reply);
    return reply.status(NO_CONTENT).send();
  });
}

export function registerSessionRoutes(app: FastifyInstance, services: Services): void {
  registerLogin(app, services);
  registerCurrentSession(app, services);
  registerLogout(app, services);
}
