import { z } from 'zod';
import { gridPositionSchema } from './GridPosition.js';
import { idSchema } from './Id.js';

const moveTokenSchema = z.strictObject({
  type: z.literal('token.move'),
  commandId: idSchema,
  tokenId: idSchema,
  position: gridPositionSchema,
});

const assignTokenSchema = z.strictObject({
  type: z.literal('token.assign'),
  commandId: idSchema,
  tokenId: idSchema,
  ownerId: idSchema.nullable(),
});

const toggleLightSchema = z.strictObject({
  type: z.literal('light.toggle'),
  commandId: idSchema,
  lightId: idSchema,
  isLit: z.boolean(),
});

export const clientMessageSchema = z.discriminatedUnion('type', [
  moveTokenSchema,
  assignTokenSchema,
  toggleLightSchema,
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;
