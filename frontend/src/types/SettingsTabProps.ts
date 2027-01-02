import type { CurrentParticipant } from '@vtt/shared';

export type SettingsTabProps = {
  participant: CurrentParticipant;
  onManagePlayers: ((openerId: string) => void) | null;
  onLeave: () => Promise<void>;
};
