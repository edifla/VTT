import type { NoticeProps } from '../types/NoticeProps';

const TONE_CLASSES = {
  warning: 'bg-torch text-panel',
  failure: 'border border-ember bg-panel text-ember',
};

export function Notice({ text, tone }: NoticeProps) {
  return (
    <div role="alert">
      {text !== null && <p className={`w-fit max-w-md rounded-sm px-4 py-2 font-bold shadow-md shadow-black/40 ${TONE_CLASSES[tone]}`}>{text}</p>}
    </div>
  );
}
