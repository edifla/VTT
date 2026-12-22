import { z } from 'zod';
import { participantNameSchema } from './ParticipantName.js';
import { passwordSchema } from './Password.js';

export const updatePlayerRequestSchema = z.strictObject({
  name: participantNameSchema.exactOptional(),
  password: passwordSchema.nullable().exactOptional(),
});

export type UpdatePlayerRequest = z.infer<typeof updatePlayerRequestSchema>;
