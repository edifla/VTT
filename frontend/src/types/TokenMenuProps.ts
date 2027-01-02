import type { OwnerOption } from './OwnerOption';
import type { TokenMenuPlace } from './TokenMenuPlace';
import type { VisibleToken } from './VisibleToken';

export type TokenMenuProps = {
  token: VisibleToken;
  place: TokenMenuPlace;
  options: readonly OwnerOption[];
  isLocked: boolean;
  onAssign: (token: VisibleToken, ownerId: string | null) => void;
  onClose: () => void;
  onDismiss: () => void;
};
