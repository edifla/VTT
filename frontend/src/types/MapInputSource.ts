import type { TableState } from './TableState';

export type MapInputSource = Pick<TableState, 'scene' | 'view' | 'isLost'> & {
  isGm: boolean;
  selectedId: string | null;
  isPanelOpen: boolean;
};
