import { z } from 'zod';
import { commonServerMessageSchema } from './CommonServerMessage.js';
import { presenceSchema } from './Presence.js';
import { gmViewUpdatedSchema } from './ViewUpdated.js';

const presenceUpdatedSchema = z.strictObject({
  type: z.literal('presence.updated'),
  participants: z.array(presenceSchema),
});

export const gmServerMessageSchema = z.discriminatedUnion('type', [
  commonServerMessageSchema,
  gmViewUpdatedSchema,
  presenceUpdatedSchema,
]);

export type GmServerMessage = z.infer<typeof gmServerMessageSchema>;
