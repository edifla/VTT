import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  currentParticipantSchema,
  entryResponseSchema,
  ERROR_STATUS,
  errorResponseSchema,
  playerSchema,
  serverMessageSchema,
} from '../../src/index.js';

const SENT_TO_BROWSER = {
  currentParticipantSchema,
  entryResponseSchema,
  errorResponseSchema,
  playerSchema,
  serverMessageSchema,
};
const ALLOWED_FIELDS = ['hasPassword', 'requiresPassword'];

function getFieldNames(schema: unknown): string[] {
  if (typeof schema !== 'object' || schema === null) return [];
  const own = 'properties' in schema && schema.properties ? Object.keys(schema.properties) : [];
  return [...own, ...Object.values(schema).flatMap(getFieldNames)];
}

describe('responses', () => {
  it.each(Object.entries(SENT_TO_BROWSER))('has no password or session field in %s', (_name, schema) => {
    const fields = getFieldNames(z.toJSONSchema(schema));

    const secrets = fields.filter((field) => /password|session|hash|secret|cookie/i.test(field));

    expect(fields.length).toBeGreaterThan(0);
    expect(secrets.filter((field) => !ALLOWED_FIELDS.includes(field))).toEqual([]);
  });

  it('refuses to send a participant with extra data', () => {
    const participant = { id: 'p1', name: 'Ana', role: 'player', passwordHash: 'hash' };

    expect(currentParticipantSchema.safeParse(participant).success).toBe(false);
  });

  it('requires the waiting time only when there were too many attempts', () => {
    expect(errorResponseSchema.safeParse({ code: 'TOO_MANY_ATTEMPTS', retryAfterSeconds: 60 }).success).toBe(true);
    expect(errorResponseSchema.safeParse({ code: 'TOO_MANY_ATTEMPTS' }).success).toBe(false);
    expect(errorResponseSchema.safeParse({ code: 'NAME_TAKEN' }).success).toBe(true);
  });

  it.each([
    ['INVALID_INPUT', 400],
    ['INVALID_CREDENTIALS', 401],
    ['NOT_AUTHENTICATED', 401],
    ['FORBIDDEN', 403],
    ['SETUP_NOT_ALLOWED', 403],
    ['PLAYER_NOT_FOUND', 404],
    ['NAME_TAKEN', 409],
    ['PLAYER_IN_USE', 409],
    ['TOO_MANY_ATTEMPTS', 429],
  ] as const)('answers %s with status %i', (code, status) => {
    expect(ERROR_STATUS[code]).toBe(status);
  });
});
