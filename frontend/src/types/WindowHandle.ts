import type { KeyboardEvent, PointerEvent } from 'react';

export type WindowHandle = {
  startDrag: (event: PointerEvent<HTMLElement>) => void;
  drag: (event: PointerEvent<HTMLElement>) => void;
  endDrag: () => void;
  moveWithKey: (event: KeyboardEvent<HTMLElement>) => void;
};
