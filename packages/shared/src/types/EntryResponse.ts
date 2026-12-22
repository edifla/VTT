import { z } from 'zod';
import { idSchema } from './Id.js';
import { participantNameSchema } from './ParticipantName.js';
import { roleSchema } from './Role.js';

const entryParticipantSchema = z.strictObject({
  id: idSchema,
  name: participantNameSchema,
  role: roleSchema,
  requiresPassword: z.boolean(),
  isInUse: z.boolean(),
});

export const entryResponseSchema = z.strictObject({
  needsSetup: z.boolean(),
  participants: z.array(entryParticipantSchema),
});

export type EntryResponse = z.infer<typeof entryResponseSchema>;
