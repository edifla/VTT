import type { PlayerRegistry } from './PlayerRegistry';

export type PlayersPanelProps = {
  registry: PlayerRegistry;
  connectedIds: readonly string[] | null;
};
