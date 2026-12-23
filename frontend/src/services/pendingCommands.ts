import type { ClientMessage } from '@vtt/shared';
import type { CommandResult } from '../types/CommandResult';
import type { TableCommand } from '../types/TableCommand';

export class PendingCommands {
  private readonly waiting = new Map<string, (result: CommandResult) => void>();
  private lastId = 0;

  add(command: TableCommand, send: (message: ClientMessage) => void): Promise<CommandResult> {
    this.lastId += 1;
    const commandId = String(this.lastId);
    return new Promise((resolve) => {
      this.waiting.set(commandId, resolve);
      send({ ...command, commandId });
    });
  }

  finish(commandId: string, result: CommandResult): void {
    this.waiting.get(commandId)?.(result);
    this.waiting.delete(commandId);
  }

  cancelAll(): void {
    this.waiting.forEach((resolve) => { resolve('DISCONNECTED'); });
    this.waiting.clear();
  }
}
