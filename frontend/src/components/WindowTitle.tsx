import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import type { WindowTitleProps } from '../types/WindowTitleProps';
import { IconButton } from './IconButton';

const HANDLE = 'w-full cursor-move touch-none truncate rounded-tl-sm px-5 py-2 text-left font-title text-xl font-bold select-none';
const FOCUS = 'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-chalk';

export function WindowTitle({ id, title, titleRef, handle: { startDrag, drag, endDrag, moveWithKey }, onClose }: WindowTitleProps) {
  const helpId = `${id}-help`;
  return (
    <div className="flex shrink-0 items-center rounded-t-sm border-b border-divider bg-window-title">
      <h2 id={id} className="min-w-0 grow">
        <button
          ref={titleRef}
          type="button"
          aria-describedby={helpId}
          className={`${HANDLE} ${FOCUS}`}
          onPointerDown={startDrag}
          onPointerMove={drag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={moveWithKey}
        >
          {title}
        </button>
      </h2>
      <p id={helpId} hidden>As setas movem a janela.</p>
      <IconButton label="Fechar" labelSide="left" icon={<XIcon weight="bold" aria-hidden="true" />} isFlat onClick={onClose} />
    </div>
  );
}
