import type { TableParticipant } from './TableParticipant';

export type TableRosterProps = {
  participants: readonly TableParticipant[];
  isLost: boolean;
  onManage: ((openerId: string) => void) | null;
};
