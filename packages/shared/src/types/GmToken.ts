import type { z } from 'zod';
import { idSchema } from './Id.js';
import { playerTokenSchema } from './PlayerToken.js';

export const gmTokenSchema = playerTokenSchema.extend({ ownerId: idSchema.nullable() });

export type GmToken = z.infer<typeof gmTokenSchema>;
