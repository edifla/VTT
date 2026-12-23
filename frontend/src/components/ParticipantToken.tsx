import type { ParticipantTokenProps } from '../types/ParticipantTokenProps';

const TOKEN = 'grid size-16 place-content-center rounded-full border-4 text-3xl font-bold';
const SELECTED = 'border-torch bg-torch text-dark';
const AVAILABLE = 'border-line bg-dark group-hover:border-chalk';
const IN_USE = 'border-dashed border-line';
const FOCUSED = 'group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-4 group-has-focus-visible:outline-chalk';

function getInitial(name: string): string | undefined {
  return Array.from(name).at(0)?.toUpperCase();
}

function getAppearance({ participant, isSelected }: ParticipantTokenProps): string {
  if (participant.isInUse) return IN_USE;
  return isSelected ? SELECTED : AVAILABLE;
}

export function ParticipantToken(props: ParticipantTokenProps) {
  const { participant: { id, name, isInUse }, isSelected, onSelect } = props;
  return (
    <label className={`group grid w-24 justify-items-center gap-2 text-center ${isInUse ? 'text-mist' : 'cursor-pointer'}`}>
      <input
        type="radio"
        name="participant"
        value={id}
        checked={isSelected}
        disabled={isInUse}
        onChange={() => { onSelect(id); }}
        className="sr-only"
      />
      <span aria-hidden="true" className={`${TOKEN} ${FOCUSED} ${getAppearance(props)}`}>
        {getInitial(name)}
      </span>
      <span className="w-full wrap-break-word leading-tight">{name}{isInUse && <span className="block">em uso</span>}</span>
    </label>
  );
}
