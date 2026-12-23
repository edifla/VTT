import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import { requestServer } from '../../../src/services/serverRequest';

describe('requestServer', () => {
  let send: Mock<typeof fetch>;

  beforeEach(() => {
    send = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', send);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends the content as JSON and returns the answer', async () => {
    send.mockResolvedValue(Response.json({ id: 'ana' }));

    const answer = await requestServer({ method: 'POST', path: '/api/players', body: { name: 'Ana' } });

    expect(answer).toEqual({ id: 'ana' });
    expect(send).toHaveBeenCalledWith('/api/players', expect.objectContaining({
      method: 'POST', body: '{"name":"Ana"}', headers: { 'Content-Type': 'application/json' },
    }));
  });

  it('declares no content type when there is no content', async () => {
    send.mockResolvedValue(new Response(null, { status: 204 }));

    const answer = await requestServer({ method: 'DELETE', path: '/api/session' });

    expect(answer).toBeNull();
    expect(send.mock.lastCall?.[1]).not.toHaveProperty('headers');
  });

  it('keeps the code and the wait of a refusal', async () => {
    send.mockResolvedValue(Response.json({ code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: 42 }, { status: 429 }));

    const request = requestServer({ method: 'GET', path: '/api/entry' });

    await expect(request).rejects.toMatchObject({ code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: 42 });
  });

  it.each([
    { reason: 'an empty failure', response: new Response(null, { status: 500 }) },
    { reason: 'an unknown code', response: Response.json({ code: 'OTHER' }, { status: 400 }) },
    { reason: 'a page instead of data', response: new Response('<html>') },
  ])('reports $reason as unexpected', async ({ response }) => {
    send.mockResolvedValue(response);

    const request = requestServer({ method: 'GET', path: '/api/entry' });

    await expect(request).rejects.toMatchObject({ code: 'UNEXPECTED' });
  });

  it('tells when the server cannot be reached', async () => {
    send.mockRejectedValue(new TypeError('Failed to fetch'));

    const request = requestServer({ method: 'GET', path: '/api/entry' });

    await expect(request).rejects.toMatchObject({ code: 'SERVER_UNREACHABLE' });
  });
});
