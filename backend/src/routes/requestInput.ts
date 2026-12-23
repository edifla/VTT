import type { ZodType } from 'zod';
import { RequestError } from '../services/RequestError.js';

export function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const { success, data } = schema.safeParse(input);
  if (!success) throw new RequestError({ code: 'INVALID_INPUT' });
  return data;
}
