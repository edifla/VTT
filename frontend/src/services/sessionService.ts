import { currentParticipantSchema, entryResponseSchema } from '@vtt/shared';
import type { CurrentParticipant, LoginRequest } from '@vtt/shared';
import type { SessionState } from '../types/SessionState';
import { describeError } from './errorMessages';
import { ServerError } from './ServerError';
import { requestServer } from './serverRequest';

const SESSION_PATH = '/api/session';

async function fetchCurrent(signal?: AbortSignal): Promise<CurrentParticipant | null> {
  try {
    return currentParticipantSchema.parse(
      await requestServer({ method: 'GET', path: SESSION_PATH, ...(signal && { signal }) }),
    );
  } catch (error) {
    if (error instanceof ServerError && error.code === 'NOT_AUTHENTICATED') return null;
    throw error;
  }
}

async function fetchEntry(signal?: AbortSignal): Promise<SessionState> {
  const response = await requestServer({ method: 'GET', path: '/api/entry', ...(signal && { signal }) });
  const { needsSetup, participants } = entryResponseSchema.parse(response);
  return needsSetup ? { status: 'setup' } : { status: 'entry', participants };
}

export async function loadSession(signal?: AbortSignal): Promise<SessionState> {
  try {
    const participant = await fetchCurrent(signal);
    return participant ? { status: 'entered', participant } : await fetchEntry(signal);
  } catch (error) {
    return { status: 'failed', message: describeError(error) };
  }
}

export async function createGmPassword(code: string, password: string): Promise<void> {
  await requestServer({ method: 'POST', path: '/api/setup', body: { code, password } });
}

export async function logIn(login: LoginRequest): Promise<CurrentParticipant> {
  return currentParticipantSchema.parse(await requestServer({ method: 'POST', path: SESSION_PATH, body: login }));
}

export async function logOut(): Promise<void> {
  await requestServer({ method: 'DELETE', path: SESSION_PATH });
}
