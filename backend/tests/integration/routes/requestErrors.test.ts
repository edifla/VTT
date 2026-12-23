import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../../../src/config/logger.js';
import { createMemoryWorld } from '../../support/memoryWorld.js';
import { ANA, GM } from '../../support/participants.js';
import { createTestApp } from '../../support/testApp.js';

describe('request errors', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { type: 'application/json', payload: '{' },
    { type: 'application/json', payload: '{"participantId":"ana","role":"gm"}' },
    { type: 'application/json', payload: 'null' },
    { type: 'text/plain', payload: '{"participantId":"ana"}' },
    { type: 'application/x-www-form-urlencoded', payload: 'participantId=ana' },
  ])('answers INVALID_INPUT to $payload as $type', async ({ type, payload }) => {
    const { app } = await createTestApp(createMemoryWorld([GM, ANA]));

    const response = await app.inject({
      method: 'POST', url: '/api/session', payload, headers: { 'content-type': type },
    });

    expect([response.statusCode, response.json()]).toEqual([400, { code: 'INVALID_INPUT' }]);
  });

  it('logs an unexpected failure and does not describe it to the browser', async () => {
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    const { app } = await createTestApp(createMemoryWorld([{ ...GM, passwordHash: 'damaged' }]));
    const payload = { participantId: 'gm', password: 'tocha acesa' };

    const response = await app.inject({ method: 'POST', url: '/api/session', payload });

    expect([response.statusCode, response.body]).toEqual([500, '']);
    expect(logError).toHaveBeenCalledWith('POST /api/session failed', expect.any(Error));
    expect(JSON.stringify(logError.mock.calls)).not.toContain('tocha acesa');
  });
});
