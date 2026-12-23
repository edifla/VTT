import type { Player } from '@vtt/shared';

export type PlayerRemovalProps = {
  player: Player;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
};
