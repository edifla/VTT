import { z } from 'zod';
import { gmTokenSchema } from './GmToken.js';
import { lightSchema } from './Light.js';
import { playerTokenSchema } from './PlayerToken.js';

const viewUpdatedSchema = z.strictObject({
  type: z.literal('view.updated'),
  revision: z.int().nonnegative(),
  lights: z.array(lightSchema),
});

export const playerViewUpdatedSchema = viewUpdatedSchema.extend({ tokens: z.array(playerTokenSchema) });

export const gmViewUpdatedSchema = viewUpdatedSchema.extend({ tokens: z.array(gmTokenSchema) });
