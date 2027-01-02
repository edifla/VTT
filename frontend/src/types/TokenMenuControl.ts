import type { TokenMenuPlace } from './TokenMenuPlace';
import type { VisibleToken } from './VisibleToken';

export type TokenMenuControl = {
  opened: { token: VisibleToken; place: TokenMenuPlace } | null;
  open: (tokenId: string) => void;
  close: () => void;
  dismiss: () => void;
};
