import type { Light } from '@vtt/shared';
import type { TokenPanelProps } from './TokenPanelProps';

export type GmToolsProps = Pick<TokenPanelProps, 'tokens' | 'controls'> & {
  lights: readonly Light[];
  connectedIds: readonly string[] | null;
  onSessionOver: () => Promise<void>;
};
