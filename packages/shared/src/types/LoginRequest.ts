import { z } from 'zod';
import { idSchema } from './Id.js';
import { passwordSchema } from './Password.js';

export const loginRequestSchema = z.strictObject({
  participantId: idSchema,
  password: passwordSchema.exactOptional(),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;
