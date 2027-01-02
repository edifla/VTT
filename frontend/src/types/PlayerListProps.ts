import type { Player } from '@vtt/shared';
import type { PlayerItemProps } from './PlayerItemProps';

export type PlayerListProps = Pick<PlayerItemProps, 'isLocked' | 'actions' | 'onSaved' | 'onRemoved'> & {
  players: Player[];
  connectedIds: readonly string[] | null;
};
