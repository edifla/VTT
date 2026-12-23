import { idSchema, participantNameSchema, roleSchema } from '@vtt/shared';
import { z } from 'zod';
import type { ZodType } from 'zod';
import type { StoredParticipant } from '../../types/StoredParticipant.js';

export const storedParticipantSchema = z
  .strictObject({
    id: idSchema,
    name: participantNameSchema,
    role: roleSchema,
    passwordHash: z.string().min(1).nullable(),
  })
  .refine(({ role, passwordHash }) => role !== 'gm' || passwordHash !== null, 'The GM needs a password') satisfies ZodType<StoredParticipant>;
