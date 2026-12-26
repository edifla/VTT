import type { CommandResult } from './CommandResult';

export type PendingCommand = {
  resolve: (result: CommandResult) => void;
  timer: number;
};
