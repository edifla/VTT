import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import type { Services } from '../../src/types/Services.js';
import type { World } from '../../src/types/World.js';
import { createTestApp } from './testApp.js';

type PlayersApp = {
  app: FastifyInstance;
  services: Services;
  request: (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path?: string, payload?: object) => Promise<LightMyRequestResponse>;
};

export async function createPlayersApp(world: World, participantId = 'gm'): Promise<PlayersApp> {
  const { app, services } = await createTestApp(world);
  const cookies = { vtt_session: services.sessions.start({ participantId, previousToken: undefined }) };
  return {
    app,
    services,
    request: (method, path = '', payload) =>
      app.inject({ method, url: `/api/players${path}`, cookies, ...(payload && { payload }) }),
  };
}
