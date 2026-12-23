import type { Player } from '@vtt/shared';

export type PlayerSummaryProps = {
  player: Player;
  isConnected: boolean | null;
  onEdit: () => void;
  onRemove: () => void;
};
