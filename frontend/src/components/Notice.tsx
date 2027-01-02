import type { NoticeProps } from '../types/NoticeProps';

const TONE_CLASSES = {
  warning: 'bg-torch text-panel',
  info: 'border border-divider bg-panel text-chalk',
  failure: 'border border-ember bg-panel text-ember',
};

export function Notice({ text, tone }: NoticeProps) {
  return (
    <div role={tone === 'info' ? 'status' : 'alert'}>
      {text !== null && <p className={`mb-2 w-fit max-w-md rounded-sm px-4 py-2 font-bold shadow-md shadow-black/40 ${TONE_CLASSES[tone]}`}>{text}</p>}
    </div>
  );
}
