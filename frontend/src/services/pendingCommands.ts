import type { ClientMessage } from '@vtt/shared';
import type { CommandResult } from '../types/CommandResult';
import type { PendingCommand } from '../types/PendingCommand';
import type { TableCommand } from '../types/TableCommand';

const ANSWER_LIMIT_MS = 10_000;

export class PendingCommands {
  private readonly waiting = new Map<string, PendingCommand>();
  private readonly onSilence: () => void;
  private lastId = 0;

  constructor(onSilence: () => void) {
    this.onSilence = onSilence;
  }

  add(command: TableCommand, send: (message: ClientMessage) => void): Promise<CommandResult> {
    this.lastId += 1;
    const commandId = String(this.lastId);
    return new Promise((resolve) => {
      this.waiting.set(commandId, { resolve, timer: window.setTimeout(this.onSilence, ANSWER_LIMIT_MS) });
      send({ ...command, commandId });
    });
  }

  finish(commandId: string, result: CommandResult): void {
    const command = this.waiting.get(commandId);
    if (!command) return;
    window.clearTimeout(command.timer);
    this.waiting.delete(commandId);
    command.resolve(result);
  }

  cancelAll(): void {
    [...this.waiting.keys()].forEach((commandId) => { this.finish(commandId, 'INTERRUPTED'); });
  }
}
