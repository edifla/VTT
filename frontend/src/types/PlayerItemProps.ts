import type { Player } from '@vtt/shared';
import type { PlayerActions } from './PlayerActions';

export type PlayerItemProps = {
  player: Player;
  isConnected: boolean | null;
  isLocked: boolean;
  actions: Pick<PlayerActions, 'change' | 'remove'>;
  onSaved: (name: string) => void;
  onRemoved: (name: string) => void;
};
