import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { Point } from '@vtt/geometry';
import { getArrowDirection } from '../canvas/arrowKeys';
import type { WindowDrag } from '../types/WindowDrag';
import type { WindowPosition } from '../types/WindowPosition';

const KEY_STEP = 24;

function keepOnScreen({ x, y }: Point): Point {
  return { x: Math.max(x, 0), y: Math.max(y, 0) };
}

function readPlace(element: HTMLElement | null): Point {
  const box = element?.getBoundingClientRect();
  return { x: box?.left ?? 0, y: box?.top ?? 0 };
}

function followPointer({ origin, start }: WindowDrag, { x, y }: Point): Point {
  return keepOnScreen({ x: origin.x + x - start.x, y: origin.y + y - start.y });
}

function moveWithStep({ x, y }: Point, step: Point): Point {
  return keepOnScreen({ x: x + step.x * KEY_STEP, y: y + step.y * KEY_STEP });
}

export function useWindowPosition(getInitialPlace: () => Point): WindowPosition {
  const windowRef = useRef<HTMLDialogElement>(null);
  const dragRef = useRef<WindowDrag | null>(null);
  const [place, setPlace] = useState(() => keepOnScreen(getInitialPlace()));
  function startDrag({ button, clientX, clientY, pointerId, currentTarget }: PointerEvent<HTMLElement>): void {
    if (button !== 0) return;
    currentTarget.setPointerCapture(pointerId);
    dragRef.current = { origin: readPlace(windowRef.current), start: { x: clientX, y: clientY } };
  }
  function drag({ clientX, clientY }: PointerEvent<HTMLElement>): void {
    if (dragRef.current) setPlace(followPointer(dragRef.current, { x: clientX, y: clientY }));
  }
  function endDrag(): void {
    dragRef.current = null;
  }
  function cancelDrag(): boolean {
    if (!dragRef.current) return false;
    setPlace(dragRef.current.origin);
    endDrag();
    return true;
  }
  function moveWithKey(event: KeyboardEvent<HTMLElement>): void {
    const step = getArrowDirection(event);
    if (!step) return;
    event.preventDefault();
    setPlace(moveWithStep(readPlace(windowRef.current), step));
  }
  return { windowRef, place, handle: { startDrag, drag, endDrag, moveWithKey }, cancelDrag };
}
