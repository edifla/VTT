import { entryResponseSchema } from '@vtt/shared';
import type { FastifyInstance } from 'fastify';
import type { Services } from '../types/Services.js';

export function registerEntryRoutes(app: FastifyInstance, { entry, setup }: Services): void {
  app.get('/api/entry', () =>
    entryResponseSchema.parse({ needsSetup: setup.isNeeded(), participants: entry.listParticipants() }),
  );
}
