import { z } from 'zod';
import type { ZodType } from 'zod';
import { storedSessionSchema } from './storedSessionSchema.js';
import type { SessionsFile } from '../../types/SessionsFile.js';

export const sessionsFileSchema = z.strictObject({
  schemaVersion: z.literal(1),
  sessions: z.array(storedSessionSchema),
}) satisfies ZodType<SessionsFile>;
