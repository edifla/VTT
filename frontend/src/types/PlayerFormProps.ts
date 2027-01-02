import type { Player } from '@vtt/shared';
import type { PlayerFormValues } from './PlayerFormValues';

export type PlayerFormProps = {
  player?: Player;
  isLocked: boolean;
  onSubmit: (values: PlayerFormValues) => Promise<void>;
  onCancel?: () => void;
};
