import { z } from 'zod';

const simpleErrorSchema = z.strictObject({
  code: z.enum([
    'INVALID_INPUT',
    'INVALID_CREDENTIALS',
    'NOT_AUTHENTICATED',
    'FORBIDDEN',
    'SETUP_NOT_ALLOWED',
    'PLAYER_NOT_FOUND',
    'NAME_TAKEN',
    'PLAYER_IN_USE',
  ]),
});

const tooManyAttemptsSchema = z.strictObject({
  code: z.literal('TOO_MANY_ATTEMPTS'),
  retryAfterSeconds: z.int().positive(),
});

export const errorResponseSchema = z.discriminatedUnion('code', [simpleErrorSchema, tooManyAttemptsSchema]);

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
