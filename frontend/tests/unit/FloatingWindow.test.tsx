import { createRef } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FloatingWindow } from '../../src/components/FloatingWindow';

const BOX = { left: 300, top: 200 };
const onClose = vi.fn();

function getTitle(): HTMLElement {
  return screen.getByRole('button', { name: 'Jogadores' });
}

function readPlace(): (string | undefined)[] {
  const layer = screen.getByRole('dialog').parentElement;
  return [layer?.style.gridTemplateColumns, layer?.style.gridTemplateRows];
}

function place(x: number, y: number): string[] {
  return [`minmax(0px, ${x}px) 480px`, `minmax(0px, ${y}px) auto`];
}

describe('FloatingWindow', () => {
  beforeEach(() => {
    Element.prototype.setPointerCapture = vi.fn();
    vi.spyOn(HTMLDialogElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(BOX.left, BOX.top, 480, 400));
    render(<FloatingWindow title="Jogadores" titleRef={createRef()} isCovered={false} onClose={onClose}>Lista</FloatingWindow>);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    onClose.mockReset();
    Reflect.deleteProperty(Element.prototype, 'setPointerCapture');
  });

  it('follows the pointer only while the title is held', () => {
    fireEvent.pointerDown(getTitle(), { button: 0, clientX: 320, clientY: 210 });
    fireEvent.pointerMove(getTitle(), { clientX: 420, clientY: 180 });
    fireEvent.pointerUp(getTitle());

    fireEvent.pointerMove(getTitle(), { clientX: 700, clientY: 700 });

    expect(readPlace()).toEqual(place(400, 170));
  });

  it('stops at the top and left edges', () => {
    fireEvent.pointerDown(getTitle(), { button: 0, clientX: 320, clientY: 210 });

    fireEvent.pointerMove(getTitle(), { clientX: -900, clientY: -900 });

    expect(readPlace()).toEqual(place(0, 0));
  });

  it('ignores the other buttons of the mouse', () => {
    const before = readPlace();

    fireEvent.pointerDown(getTitle(), { button: 2, clientX: 320, clientY: 210 });
    fireEvent.pointerMove(getTitle(), { clientX: 420, clientY: 180 });

    expect(readPlace()).toEqual(before);
  });

  it.each([
    { key: 'ArrowLeft', x: 276, y: 200 },
    { key: 'ArrowRight', x: 324, y: 200 },
    { key: 'ArrowUp', x: 300, y: 176 },
    { key: 'ArrowDown', x: 300, y: 224 },
  ])('moves with $key', ({ key, x, y }) => {
    fireEvent.keyDown(getTitle(), { key });

    expect(readPlace()).toEqual(place(x, y));
  });

  it('puts the window back on Esc during a drag, and closes only with the next one', () => {
    fireEvent.pointerDown(getTitle(), { button: 0, clientX: 320, clientY: 210 });
    fireEvent.pointerMove(getTitle(), { clientX: 420, clientY: 180 });
    fireEvent.keyDown(window, { key: 'Escape' });
    const afterFirst = [readPlace(), onClose.mock.calls.length];

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(afterFirst).toEqual([place(BOX.left, BOX.top), 0]);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
