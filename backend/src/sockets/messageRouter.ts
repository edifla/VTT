import { parseClientMessage } from '@vtt/shared';
import type { Services } from '../types/Services.js';
import type { TableConnection } from '../types/TableConnection.js';

export function handleMessage(text: string, connection: TableConnection, { commands, presence, views }: Services): void {
  if (!presence.isActive(connection)) return;
  const parsed = parseClientMessage(text);
  if (!parsed.isValid) {
    const { commandId } = parsed;
    if (commandId !== null) connection.send({ type: 'command.rejected', commandId, reason: 'INVALID_MESSAGE' });
    return;
  }
  const { commandId } = parsed.message;
  const reason = commands.execute(connection, parsed.message);
  if (reason) {
    connection.send({ type: 'command.rejected', commandId, reason });
    return;
  }
  connection.send({ type: 'command.accepted', commandId });
  views.refresh();
}
