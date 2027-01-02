import type { KeyboardEvent } from 'react';
import type { VisibleToken } from './VisibleToken';

export type TokenButtonProps = {
  token: VisibleToken;
  isSelected: boolean;
  onSelect: (tokenId: string) => void;
  onOpenMenu: (tokenId: string) => void;
  onReach: (token: VisibleToken) => void;
  onKeyDown: (event: KeyboardEvent) => void;
};
