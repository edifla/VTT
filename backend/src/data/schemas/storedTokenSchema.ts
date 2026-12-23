import { gridPositionSchema, idSchema, localUrlSchema } from '@vtt/shared';
import { z } from 'zod';
import type { ZodType } from 'zod';
import type { StoredToken } from '../../types/StoredToken.js';

export const storedTokenSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  imageUrl: localUrlSchema,
  position: gridPositionSchema,
  ownerId: idSchema.nullable(),
}) satisfies ZodType<StoredToken>;
