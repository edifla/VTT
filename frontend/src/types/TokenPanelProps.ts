import type { Player } from '@vtt/shared';
import type { TokenControls } from './TokenControls';
import type { VisibleToken } from './VisibleToken';

export type TokenPanelProps = {
  tokens: readonly VisibleToken[];
  players: readonly Player[] | null;
  controls: TokenControls;
};
