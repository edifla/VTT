import type { Player } from '@vtt/shared';

export type PlayerSummaryProps = {
  player: Player;
  onEdit: () => void;
  onRemove: () => void;
};
