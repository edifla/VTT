import type { ServerMessage } from '@vtt/shared';
import type { Services } from '../../src/types/Services.js';
import type { TableConnection } from '../../src/types/TableConnection.js';

type RecordedConnection = TableConnection & { messages: ServerMessage[]; endings: number };

export function createConnection(participantId: string, token?: string): RecordedConnection {
  const connection: RecordedConnection = {
    participantId,
    token,
    isGm: participantId === 'gm',
    messages: [],
    endings: 0,
    send(message) { connection.messages.push(message); },
    endSession() { connection.endings += 1; },
  };
  return connection;
}

export function connectWithSession({ presence, sessions }: Services, participantId: string): RecordedConnection {
  const connection = createConnection(participantId, sessions.start({ participantId, previousToken: undefined }));
  presence.connect(connection);
  return connection;
}
