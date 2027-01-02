import type { SwitchProps } from '../types/SwitchProps';

const TARGET = 'grid size-11 shrink-0 place-content-center rounded-sm focus-visible:outline-3 focus-visible:outline-chalk';
const TRACK = 'flex h-6 w-10 items-center rounded-full border px-0.5 transition-colors motion-reduce:transition-none';
const KNOB = 'size-4 rounded-full transition-[translate] motion-reduce:transition-none';

export function Switch({ label, descriptionId, isOn, isLocked, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-describedby={descriptionId}
      aria-checked={isOn}
      aria-disabled={isLocked}
      onClick={() => { if (!isLocked) onToggle(); }}
      className={`${TARGET} ${isLocked ? 'opacity-60' : 'cursor-pointer hover:bg-dim'}`}
    >
      <span aria-hidden="true" className={`${TRACK} ${isOn ? 'border-torch bg-torch' : 'border-line bg-panel'}`}>
        <span className={`${KNOB} ${isOn ? 'translate-x-4 bg-panel' : 'bg-muted'}`} />
      </span>
    </button>
  );
}
