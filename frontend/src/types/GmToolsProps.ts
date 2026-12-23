import type { TokenPanelProps } from './TokenPanelProps';

export type GmToolsProps = Pick<TokenPanelProps, 'tokens' | 'controls'> & {
  connectedIds: readonly string[] | null;
  onSessionOver: () => Promise<void>;
};
