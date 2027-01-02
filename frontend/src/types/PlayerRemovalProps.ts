import type { Player } from '@vtt/shared';

export type PlayerRemovalProps = {
  player: Player;
  isLocked: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
};
