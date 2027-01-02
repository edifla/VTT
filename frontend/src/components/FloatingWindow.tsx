import { useId } from 'react';
import type { Point } from '@vtt/geometry';
import { useEscape } from '../hooks/useEscape';
import { useWindowPosition } from '../hooks/useWindowPosition';
import type { FloatingWindowProps } from '../types/FloatingWindowProps';
import { WindowTitle } from './WindowTitle';

const WIDTH = 480;
const PANEL_WIDTH = 320;
const HALF = 0.5;
const TOP_PORTION = 0.1;
const LAYER = 'pointer-events-none absolute inset-0 z-25 grid content-start';
const BOX = 'pointer-events-auto static col-start-2 row-start-2 m-0 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-none flex-col rounded-sm border border-divider bg-panel p-0 text-chalk shadow-lg shadow-black/50';

function getInitialPosition(): Point {
  return { x: (window.innerWidth - PANEL_WIDTH - WIDTH) * HALF, y: window.innerHeight * TOP_PORTION };
}

export function FloatingWindow({ title, titleRef, isCovered, onClose, children }: FloatingWindowProps) {
  const id = useId();
  const { windowRef, place: { x, y }, handle, cancelDrag } = useWindowPosition(getInitialPosition);
  useEscape(() => { if (!cancelDrag()) onClose(); }, !isCovered);
  const tracks = { gridTemplateColumns: `minmax(0, ${x}px) ${WIDTH}px`, gridTemplateRows: `minmax(0, ${y}px) auto` };
  return (
    <div className={LAYER} style={tracks}>
      <dialog ref={windowRef} open aria-labelledby={id} className={BOX}>
        <WindowTitle id={id} title={title} titleRef={titleRef} handle={handle} onClose={onClose} />
        <div className="min-h-0 overflow-y-auto scrollbar-panel">{children}</div>
      </dialog>
    </div>
  );
}
