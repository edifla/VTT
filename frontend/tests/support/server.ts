import { vi } from 'vitest';
import type { Mock } from 'vitest';
import { FakeSocket } from './FakeSocket';

export type Answers = Record<string, () => Response>;

const NOT_AUTHENTICATED = { code: 'NOT_AUTHENTICATED' };

export function refuse(status: number, code: string): Response {
  return Response.json({ code }, { status });
}

export function stubServer(answers: Answers): Mock<typeof fetch> {
  const send = vi.fn<typeof fetch>(async (input, options) => {
    const path = typeof input === 'string' ? input : '';
    const answer = answers[`${options?.method ?? 'GET'} ${path}`];
    return Promise.resolve(answer?.() ?? Response.json(NOT_AUTHENTICATED, { status: 401 }));
  });
  vi.stubGlobal('fetch', send);
  FakeSocket.install();
  return send;
}

export function readBodies(send: Mock<typeof fetch>, method: string): unknown[] {
  return send.mock.calls
    .filter(([, options]) => options?.method === method)
    .map(([, options]) => (typeof options?.body === 'string' ? JSON.parse(options.body) as unknown : null));
}
