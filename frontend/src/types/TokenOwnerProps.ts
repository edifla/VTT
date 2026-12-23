import type { Player } from '@vtt/shared';
import type { VisibleToken } from './VisibleToken';

export type TokenOwnerProps = {
  token: VisibleToken;
  players: readonly Player[];
  onChange: (ownerId: string | null) => void;
};
