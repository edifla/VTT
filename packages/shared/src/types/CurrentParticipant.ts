import { z } from 'zod';
import { idSchema } from './Id.js';
import { participantNameSchema } from './ParticipantName.js';
import { roleSchema } from './Role.js';

export const currentParticipantSchema = z.strictObject({
  id: idSchema,
  name: participantNameSchema,
  role: roleSchema,
});

export type CurrentParticipant = z.infer<typeof currentParticipantSchema>;
