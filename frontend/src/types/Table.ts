import type { CommandResult } from './CommandResult';
import type { TableCommand } from './TableCommand';
import type { TableSceneView } from './TableSceneView';
import type { TableState } from './TableState';

export type Table = {
  state: TableState;
  getView: () => TableSceneView | null;
  execute: (command: TableCommand) => Promise<CommandResult>;
};
