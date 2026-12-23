import type { FastifyReply, FastifyRequest } from 'fastify';
import { SESSION_SECONDS } from '../services/sessionService.js';

const COOKIE_NAME = 'vtt_session';
const COOKIE_OPTIONS = { path: '/', httpOnly: true, sameSite: 'strict' } as const;

export function readSessionToken({ cookies }: FastifyRequest): string | undefined {
  return cookies[COOKIE_NAME];
}

export function setSessionCookie(reply: FastifyReply, token: string): void {
  reply.setCookie(COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge: SESSION_SECONDS });
}

export function clearSessionCookie(reply: FastifyReply): void {
  reply.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
}
