import { idSchema, participantColorSchema, participantNameSchema, roleSchema } from '@vtt/shared';
import { z } from 'zod';
import type { ZodType } from 'zod';
import type { StoredParticipant } from '../../types/StoredParticipant.js';

export const participantV1Schema = z.strictObject({
  id: idSchema,
  name: participantNameSchema,
  role: roleSchema,
  passwordHash: z.string().min(1).nullable(),
}) satisfies ZodType<Omit<StoredParticipant, 'color'>>;

export const storedParticipantSchema = participantV1Schema
  .extend({ color: participantColorSchema })
  .refine(({ role, passwordHash }) => role !== 'gm' || passwordHash !== null, 'The GM needs a password') satisfies ZodType<StoredParticipant>;
