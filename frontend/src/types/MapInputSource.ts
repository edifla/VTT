import type { TableState } from './TableState';

export type MapInputSource = Pick<TableState, 'scene' | 'view'> & {
  isGm: boolean;
  selectedId: string | null;
  isPanelOpen: boolean;
};
