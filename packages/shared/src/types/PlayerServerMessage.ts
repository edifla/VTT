import { z } from 'zod';
import { commonServerMessageSchema } from './CommonServerMessage.js';
import { playerPresenceUpdatedSchema } from './PresenceUpdated.js';
import { playerViewUpdatedSchema } from './ViewUpdated.js';

export const playerServerMessageSchema = z.discriminatedUnion('type', [
  commonServerMessageSchema,
  playerViewUpdatedSchema,
  playerPresenceUpdatedSchema,
]);

export type PlayerServerMessage = z.infer<typeof playerServerMessageSchema>;
