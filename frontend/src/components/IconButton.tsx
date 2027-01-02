import type { IconButtonProps } from '../types/IconButtonProps';

const SHAPE = 'group relative grid size-11 cursor-pointer place-content-center rounded-sm border text-2xl shadow-md shadow-black/40';
const FOCUS = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-chalk';
const IDLE = 'border-divider bg-panel text-chalk hover:bg-dim';
const HIGHLIGHTED = 'border-torch bg-torch text-panel';
const LABEL = 'pointer-events-none invisible absolute top-1/2 w-max max-w-64 -translate-y-1/2 rounded-sm border border-divider bg-panel px-3 py-1 text-base text-chalk group-hover:visible group-focus-visible:visible';
const LABEL_SIDES = { left: 'right-full mr-3', right: 'left-full ml-3' };

export function IconButton({ label, icon, labelSide, isPressed, isExpanded, isHighlighted = false, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isPressed}
      aria-expanded={isExpanded}
      onClick={onClick}
      className={`${SHAPE} ${FOCUS} ${isHighlighted ? HIGHLIGHTED : IDLE}`}
    >
      {icon}
      <span aria-hidden="true" className={`${LABEL} ${LABEL_SIDES[labelSide]}`}>{label}</span>
    </button>
  );
}
