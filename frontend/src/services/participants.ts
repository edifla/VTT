import { GM_COLOR } from '@vtt/shared';
import type { OwnerOption } from '../types/OwnerOption';
import type { TableParticipant } from '../types/TableParticipant';
import type { TableState } from '../types/TableState';

const GM_OPTION: OwnerOption = { id: null, name: 'Só o mestre', color: GM_COLOR };

export function getConnectedIds({ participants, isLost }: Pick<TableState, 'participants' | 'isLost'>): string[] | null {
  if (!participants || isLost) return null;
  return participants.flatMap(({ id, isConnected }) => (isConnected && id !== undefined ? [id] : []));
}

export function getOwnerOptions(participants: readonly TableParticipant[] | null): OwnerOption[] {
  const players = (participants ?? []).flatMap(({ id, name, color, isMe }) => (isMe || id === undefined ? [] : [{ id, name, color }]));
  return [GM_OPTION, ...players];
}
