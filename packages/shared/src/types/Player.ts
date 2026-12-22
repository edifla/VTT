import { z } from 'zod';
import { idSchema } from './Id.js';
import { participantNameSchema } from './ParticipantName.js';

export const playerSchema = z.strictObject({
  id: idSchema,
  name: participantNameSchema,
  hasPassword: z.boolean(),
  isConnected: z.boolean(),
});

export type Player = z.infer<typeof playerSchema>;
