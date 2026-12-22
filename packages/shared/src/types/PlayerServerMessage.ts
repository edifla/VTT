import { z } from 'zod';
import { commonServerMessageSchema } from './CommonServerMessage.js';
import { playerViewUpdatedSchema } from './ViewUpdated.js';

export const playerServerMessageSchema = z.discriminatedUnion('type', [
  commonServerMessageSchema,
  playerViewUpdatedSchema,
]);

export type PlayerServerMessage = z.infer<typeof playerServerMessageSchema>;
