import { fileURLToPath } from 'node:url';
import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import { buildApp } from '../../src/app.js';
import { createServices } from '../../src/services/createServices.js';
import type { Services } from '../../src/types/Services.js';
import type { World } from '../../src/types/World.js';

const NO_INTERFACE = fileURLToPath(new URL('.', import.meta.url));

export async function createTestApp(world: World): Promise<{ app: FastifyInstance; services: Services }> {
  const services = createServices(world);
  return { services, app: await buildApp({ interfacePath: NO_INTERFACE, services }) };
}

export function login(app: FastifyInstance, payload: object, options: object = {}): Promise<LightMyRequestResponse> {
  return app.inject({ method: 'POST', url: '/api/session', payload, ...options });
}

export function readCookie(response: LightMyRequestResponse): Record<string, string> {
  return Object.fromEntries(response.cookies.map(({ name, value }) => [name, value]));
}
