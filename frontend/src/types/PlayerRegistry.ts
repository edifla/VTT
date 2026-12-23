import type { PlayerActions } from './PlayerActions';
import type { PlayersState } from './PlayersState';

export type PlayerRegistry = PlayerActions & {
  state: PlayersState;
};
