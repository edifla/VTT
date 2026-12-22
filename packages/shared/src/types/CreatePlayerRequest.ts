import { z } from 'zod';
import { participantNameSchema } from './ParticipantName.js';
import { passwordSchema } from './Password.js';

export const createPlayerRequestSchema = z.strictObject({
  name: participantNameSchema,
  password: passwordSchema.exactOptional(),
});

export type CreatePlayerRequest = z.infer<typeof createPlayerRequestSchema>;
