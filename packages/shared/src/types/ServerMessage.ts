import { z } from 'zod';
import { gmTokenSchema } from './GmToken.js';
import { idSchema } from './Id.js';
import { lightSchema } from './Light.js';
import { playerTokenSchema } from './PlayerToken.js';
import { presenceSchema } from './Presence.js';
import { rejectionReasonSchema } from './RejectionReason.js';
import { sceneInfoSchema } from './SceneInfo.js';

const sceneLoadedSchema = z.strictObject({ type: z.literal('scene.loaded'), scene: sceneInfoSchema });

const viewUpdatedSchema = z.strictObject({
  type: z.literal('view.updated'),
  revision: z.int().nonnegative(),
  tokens: z.union([z.array(playerTokenSchema), z.array(gmTokenSchema)]),
  lights: z.array(lightSchema),
});

const presenceUpdatedSchema = z.strictObject({
  type: z.literal('presence.updated'),
  participants: z.array(presenceSchema),
});

const commandAcceptedSchema = z.strictObject({ type: z.literal('command.accepted'), commandId: idSchema });

const commandRejectedSchema = z.strictObject({
  type: z.literal('command.rejected'),
  commandId: idSchema,
  reason: rejectionReasonSchema,
});

export const serverMessageSchema = z.discriminatedUnion('type', [
  sceneLoadedSchema,
  viewUpdatedSchema,
  presenceUpdatedSchema,
  commandAcceptedSchema,
  commandRejectedSchema,
]);

export type ServerMessage = z.infer<typeof serverMessageSchema>;
