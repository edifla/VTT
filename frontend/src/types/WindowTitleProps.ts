import type { RefObject } from 'react';
import type { WindowHandle } from './WindowHandle';

export type WindowTitleProps = {
  id: string;
  title: string;
  titleRef: RefObject<HTMLButtonElement | null>;
  handle: WindowHandle;
  onClose: () => void;
};
