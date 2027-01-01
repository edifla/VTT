import { z } from 'zod';
import { idSchema } from './Id.js';
import { participantColorSchema } from './ParticipantColor.js';
import { participantNameSchema } from './ParticipantName.js';

export const playerSchema = z.strictObject({
  id: idSchema,
  name: participantNameSchema,
  color: participantColorSchema,
  hasPassword: z.boolean(),
  isConnected: z.boolean(),
});

export type Player = z.infer<typeof playerSchema>;
