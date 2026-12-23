import type { CommandResult } from './CommandResult';
import type { TableCommand } from './TableCommand';
import type { TableState } from './TableState';

export type Table = {
  state: TableState;
  execute: (command: TableCommand) => Promise<CommandResult>;
};
