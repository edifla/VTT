import type { TokenPanelProps } from './TokenPanelProps';
import type { VisibleToken } from './VisibleToken';

export type TokenItemProps = Pick<TokenPanelProps, 'players' | 'controls'> & {
  token: VisibleToken;
};
