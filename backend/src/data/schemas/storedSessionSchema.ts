import { idSchema } from '@vtt/shared';
import { z } from 'zod';
import type { ZodType } from 'zod';
import type { StoredSession } from '../../types/StoredSession.js';

export const storedSessionSchema = z.strictObject({
  tokenHash: z.string().min(1),
  participantId: idSchema,
  expiresAt: z.iso.datetime(),
}) satisfies ZodType<StoredSession>;
