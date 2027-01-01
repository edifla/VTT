import { z } from 'zod';
import { idSchema } from './Id.js';
import { participantColorSchema } from './ParticipantColor.js';
import { participantNameSchema } from './ParticipantName.js';

export const playerPresenceSchema = z.strictObject({
  name: participantNameSchema,
  color: participantColorSchema,
  isConnected: z.boolean(),
  isMe: z.boolean(),
  id: z.never().exactOptional(),
});

export const gmPresenceSchema = playerPresenceSchema.extend({ id: idSchema });

export type PlayerPresence = z.infer<typeof playerPresenceSchema>;

export type GmPresence = z.infer<typeof gmPresenceSchema>;
