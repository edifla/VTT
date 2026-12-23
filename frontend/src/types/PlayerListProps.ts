import type { Player } from '@vtt/shared';
import type { PlayerItemProps } from './PlayerItemProps';

export type PlayerListProps = Pick<PlayerItemProps, 'actions' | 'onSaved' | 'onRemoved'> & {
  players: Player[];
  connectedIds: readonly string[] | null;
};
