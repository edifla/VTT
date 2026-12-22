import { z } from 'zod';
import { idSchema } from './Id.js';
import { gmPasswordSchema } from './Password.js';

export const setupRequestSchema = z.strictObject({ code: idSchema, password: gmPasswordSchema });

export type SetupRequest = z.infer<typeof setupRequestSchema>;
