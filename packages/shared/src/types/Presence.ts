import { z } from 'zod';
import { idSchema } from './Id.js';
import { participantNameSchema } from './ParticipantName.js';

export const presenceSchema = z.strictObject({
  id: idSchema,
  name: participantNameSchema,
  isConnected: z.boolean(),
});

export type Presence = z.infer<typeof presenceSchema>;
