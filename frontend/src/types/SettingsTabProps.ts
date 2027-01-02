import type { CurrentParticipant } from '@vtt/shared';

export type SettingsTabProps = {
  participant: CurrentParticipant;
  onLeave: () => Promise<void>;
};
