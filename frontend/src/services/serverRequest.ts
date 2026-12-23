import { errorResponseSchema } from '@vtt/shared';
import type { ServerRequest } from '../types/ServerRequest';
import { ServerError } from './ServerError';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  try {
    return text === '' ? null : JSON.parse(text);
  } catch {
    throw new ServerError('UNEXPECTED');
  }
}

async function createError(response: Response): Promise<ServerError> {
  const { data } = errorResponseSchema.safeParse(await readJson(response));
  if (!data) return new ServerError('UNEXPECTED');
  return new ServerError(data.code, data.code === 'TOO_MANY_ATTEMPTS' ? data.retryAfterSeconds : 0);
}

async function send({ method, path, body, signal }: ServerRequest): Promise<Response> {
  try {
    return await fetch(path, {
      method,
      signal: signal ?? null,
      ...(body && { body: JSON.stringify(body), headers: JSON_HEADERS }),
    });
  } catch {
    throw new ServerError('SERVER_UNREACHABLE');
  }
}

export async function requestServer(request: ServerRequest): Promise<unknown> {
  const response = await send(request);
  if (!response.ok) throw await createError(response);
  return readJson(response);
}
