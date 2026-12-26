import type { ServerMessage } from '@vtt/shared';
import type { TableListeners } from '../types/TableListeners';
import type { PendingCommands } from './pendingCommands';

export function deliverMessage(message: ServerMessage, listeners: TableListeners, commands: PendingCommands): void {
  switch (message.type) {
    case 'scene.loaded':
      listeners.onScene(message.scene);
      break;
    case 'view.updated':
      listeners.onView(message);
      break;
    case 'presence.updated':
      listeners.onPresence(message.participants);
      break;
    case 'command.accepted':
      commands.finish(message.commandId, 'ACCEPTED');
      break;
    case 'command.rejected':
      commands.finish(message.commandId, message.reason);
      break;
  }
}
