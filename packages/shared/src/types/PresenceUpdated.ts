import { z } from 'zod';
import { gmPresenceSchema, playerPresenceSchema } from './Presence.js';

const presenceUpdatedSchema = z.strictObject({ type: z.literal('presence.updated') });

export const playerPresenceUpdatedSchema = presenceUpdatedSchema.extend({ participants: z.array(playerPresenceSchema) });

export const gmPresenceUpdatedSchema = presenceUpdatedSchema.extend({ participants: z.array(gmPresenceSchema) });
