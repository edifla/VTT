import type { CurrentParticipant } from '@vtt/shared';

export type TableViewProps = {
  participant: CurrentParticipant;
  onLeave: () => Promise<void>;
  onSessionOver: () => Promise<void>;
};
