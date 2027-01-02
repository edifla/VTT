import type { PlayersWindowControl } from './PlayersWindowControl';

export type PlayersWindowProps = {
  control: Pick<PlayersWindowControl, 'titleRef' | 'close'>;
  connectedIds: readonly string[] | null;
  isLocked: boolean;
  isCovered: boolean;
  onSessionOver: () => Promise<void>;
};
