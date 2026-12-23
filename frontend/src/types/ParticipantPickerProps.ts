import type { EntryParticipant } from './EntryParticipant';

export type ParticipantPickerProps = {
  participants: EntryParticipant[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
};
