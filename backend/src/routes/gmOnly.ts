import type { FastifyRequest } from 'fastify';
import { RequestError } from '../services/RequestError.js';
import type { SessionService } from '../services/sessionService.js';
import { readSessionToken } from './sessionCookie.js';

export function requireGm(request: FastifyRequest, sessions: SessionService): void {
  const participant = sessions.find(readSessionToken(request));
  if (!participant) throw new RequestError({ code: 'NOT_AUTHENTICATED' });
  if (participant.role !== 'gm') throw new RequestError({ code: 'FORBIDDEN' });
}
