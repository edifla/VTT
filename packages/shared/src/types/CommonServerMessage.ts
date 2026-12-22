import { z } from 'zod';
import { idSchema } from './Id.js';
import { rejectionReasonSchema } from './RejectionReason.js';
import { sceneInfoSchema } from './SceneInfo.js';

const sceneLoadedSchema = z.strictObject({ type: z.literal('scene.loaded'), scene: sceneInfoSchema });

const commandAcceptedSchema = z.strictObject({ type: z.literal('command.accepted'), commandId: idSchema });

const commandRejectedSchema = z.strictObject({
  type: z.literal('command.rejected'),
  commandId: idSchema,
  reason: rejectionReasonSchema,
});

export const commonServerMessageSchema = z.discriminatedUnion('type', [
  sceneLoadedSchema,
  commandAcceptedSchema,
  commandRejectedSchema,
]);
