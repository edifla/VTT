import fastifyWebsocket from '@fastify/websocket';
import type { WebSocket } from '@fastify/websocket';
import { CLOSE_CODES, LARGEST_MESSAGE_BYTES, TABLE_PATH } from '@vtt/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { logger } from '../config/logger.js';
import { readSessionToken } from '../routes/sessionCookie.js';
import type { Services } from '../types/Services.js';
import { startHeartbeat } from './heartbeat.js';
import { handleMessage } from './messageRouter.js';
import { isSameOrigin } from './origin.js';
import { createTableConnection } from './tableConnection.js';

const CLOSE_WAIT_MS = 1000;

function closeAll(sockets: ReadonlySet<WebSocket>): void {
  sockets.forEach((socket) => { socket.close(CLOSE_CODES.serverStopping); });
  setTimeout(() => { sockets.forEach((socket) => { socket.terminate(); }); }, CLOSE_WAIT_MS).unref();
}

function endAfterFailure(error: unknown, socket: WebSocket): void {
  logger.error('A connection to the table failed', error);
  socket.terminate();
}

function handleConnection(socket: WebSocket, request: FastifyRequest, services: Services): void {
  const { presence, sessions, views } = services;
  if (!isSameOrigin(request.headers)) {
    socket.close(CLOSE_CODES.originNotAllowed);
    return;
  }
  const token = readSessionToken(request);
  const participant = sessions.renew(token);
  if (!participant) {
    socket.close(CLOSE_CODES.sessionInvalid);
    return;
  }
  const connection = createTableConnection(socket, participant, token);
  socket.once('close', () => { presence.disconnect(connection); });
  socket.on('message', (data: Buffer) => {
    try {
      handleMessage(data.toString('utf8'), connection, services);
    } catch (error) {
      endAfterFailure(error, socket);
    }
  });
  presence.connect(connection);
  views.welcome(connection);
}

export async function registerTableSocket(app: FastifyInstance, services: Services): Promise<void> {
  await app.register(fastifyWebsocket, {
    options: { maxPayload: LARGEST_MESSAGE_BYTES },
    errorHandler: endAfterFailure,
    preClose(done) {
      closeAll(app.websocketServer.clients);
      done();
    },
  });
  const stopHeartbeat = startHeartbeat(app.websocketServer.clients, () => { services.presence.closeEnded(); });
  app.addHook('preClose', (done) => { stopHeartbeat(); done(); });
  app.get(TABLE_PATH, { websocket: true }, (socket, request) => { handleConnection(socket, request, services); });
}
