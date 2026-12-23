import type { EntryParticipant } from './EntryParticipant';

export type ParticipantTokenProps = {
  participant: EntryParticipant;
  isSelected: boolean;
  onSelect: (id: string) => void;
};
