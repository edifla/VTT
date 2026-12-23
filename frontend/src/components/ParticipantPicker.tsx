import type { ParticipantPickerProps } from '../types/ParticipantPickerProps';
import { ParticipantToken } from './ParticipantToken';

export function ParticipantPicker({ participants, selectedId, onSelect }: ParticipantPickerProps) {
  return (
    <fieldset>
      <legend className="mb-4 text-2xl font-bold">Quem é você?</legend>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-5">
        {participants.map((participant) => (
          <ParticipantToken
            key={participant.id}
            participant={participant}
            isSelected={participant.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </div>
    </fieldset>
  );
}
