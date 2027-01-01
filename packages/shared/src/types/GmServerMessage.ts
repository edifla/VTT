import { z } from 'zod';
import { commonServerMessageSchema } from './CommonServerMessage.js';
import { gmPresenceUpdatedSchema } from './PresenceUpdated.js';
import { gmViewUpdatedSchema } from './ViewUpdated.js';

export const gmServerMessageSchema = z.discriminatedUnion('type', [
  commonServerMessageSchema,
  gmViewUpdatedSchema,
  gmPresenceUpdatedSchema,
]);

export type GmServerMessage = z.infer<typeof gmServerMessageSchema>;
