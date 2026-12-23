import type { WebSocket } from '@fastify/websocket';
import { CLOSE_CODES, gmServerMessageSchema, playerServerMessageSchema } from '@vtt/shared';
import type { StoredParticipant } from '../types/StoredParticipant.js';
import type { TableConnection } from '../types/TableConnection.js';

export function createTableConnection(
  socket: WebSocket,
  { id, role }: StoredParticipant,
  token: string | undefined,
): TableConnection {
  const schema = role === 'gm' ? gmServerMessageSchema : playerServerMessageSchema;
  return {
    token,
    participantId: id,
    isGm: role === 'gm',
    send(message) { socket.send(JSON.stringify(schema.parse(message))); },
    endSession() { socket.close(CLOSE_CODES.sessionInvalid); },
  };
}
