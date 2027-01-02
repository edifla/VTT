import type { RefObject } from 'react';
import type { Point } from '@vtt/geometry';
import type { WindowHandle } from './WindowHandle';

export type WindowPosition = {
  windowRef: RefObject<HTMLDialogElement | null>;
  place: Point;
  handle: WindowHandle;
  cancelDrag: () => boolean;
};
