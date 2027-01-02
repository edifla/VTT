import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import type { OwnerOptionItemProps } from '../types/OwnerOptionItemProps';
import { ColorMarker } from './ColorMarker';

const SHAPE = 'flex min-h-11 w-full items-center gap-3 px-4 text-left';
const FOCUS = 'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chalk';

export function OwnerOptionItem({ option: { id, name, color }, isChecked, isLocked, onChoose }: OwnerOptionItemProps) {
  return (
    <button
      type="button"
      role="menuitemradio"
      tabIndex={-1}
      aria-checked={isChecked}
      aria-disabled={isLocked}
      onClick={() => { if (!isLocked && !isChecked) onChoose(id); }}
      className={`${SHAPE} ${FOCUS} ${isLocked ? 'text-muted' : 'cursor-pointer hover:bg-dim'}`}
    >
      <ColorMarker color={color} />
      <span title={name} className="grow truncate">{name}</span>
      {isChecked && <CheckIcon weight="bold" aria-hidden="true" className="shrink-0 text-xl text-torch" />}
    </button>
  );
}
