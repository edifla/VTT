import { z } from 'zod';
import { gridPositionSchema } from './GridPosition.js';
import { idSchema } from './Id.js';
import { localUrlSchema } from './LocalUrl.js';

export const playerTokenSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  imageUrl: localUrlSchema,
  position: gridPositionSchema,
  isMine: z.boolean(),
  ownerId: z.never().exactOptional(),
});

export type PlayerToken = z.infer<typeof playerTokenSchema>;
