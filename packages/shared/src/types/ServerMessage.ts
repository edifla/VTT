import { z } from 'zod';
import { gmServerMessageSchema } from './GmServerMessage.js';
import { playerServerMessageSchema } from './PlayerServerMessage.js';

export const serverMessageSchema = z.union([playerServerMessageSchema, gmServerMessageSchema]);

export type ServerMessage = z.infer<typeof serverMessageSchema>;
