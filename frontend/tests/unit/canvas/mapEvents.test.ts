import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MapController } from '../../../src/canvas/MapController';
import { listenToMap } from '../../../src/canvas/mapEvents';

const POINTER = { clientX: 130, clientY: 70, button: 0 };

describe('listenToMap', () => {
  const calls = { press: vi.fn(), drag: vi.fn(), release: vi.fn(), cancel: vi.fn(), openMenu: vi.fn(), zoom: vi.fn(), resize: vi.fn() };
  const observer = { observe: vi.fn(), disconnect: vi.fn() };
  let host: HTMLElement;
  let stop: () => void;

  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('ResizeObserver', class { observe = observer.observe; disconnect = observer.disconnect; });
    host = document.createElement('div');
    host.setPointerCapture = vi.fn();
    vi.spyOn(host, 'clientWidth', 'get').mockReturnValue(800);
    vi.spyOn(host, 'clientHeight', 'get').mockReturnValue(600);
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 50, 800, 600));
    stop = listenToMap(host, calls as unknown as MapController);
  });

  afterEach(() => {
    stop();
    vi.unstubAllGlobals();
  });

  it('gives the controller the points inside the map', () => {
    host.dispatchEvent(new MouseEvent('pointerdown', POINTER));
    host.dispatchEvent(new MouseEvent('pointermove', { ...POINTER, clientX: 140 }));
    host.dispatchEvent(new MouseEvent('pointerup', POINTER));

    expect(calls.press).toHaveBeenCalledExactlyOnceWith({ x: 30, y: 20 });
    expect(calls.drag).toHaveBeenCalledExactlyOnceWith({ x: 40, y: 20 });
    expect(calls.release).toHaveBeenCalledOnce();
  });

  it('measures the map as soon as it opens, before the browser reports the size', () => {
    expect(calls.resize).toHaveBeenCalledExactlyOnceWith({ width: 800, height: 600 });
  });

  it('ignores the other mouse buttons', () => {
    host.dispatchEvent(new MouseEvent('pointerdown', { ...POINTER, button: 2 }));

    expect(calls.press).not.toHaveBeenCalled();
  });

  it('cancels the drag with Escape, wherever the focus is', () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(calls.cancel).toHaveBeenCalledOnce();
  });

  it('takes Escape for itself only when it cancels a drag', () => {
    calls.cancel.mockReturnValueOnce(true).mockReturnValueOnce(false);
    const presses = [1, 2].map(() => new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));

    presses.forEach((press) => window.dispatchEvent(press));

    expect(presses.map(({ defaultPrevented }) => defaultPrevented)).toEqual([true, false]);
  });

  it('asks for the menu with the right button instead of opening the one of the browser', () => {
    const rightClick = new MouseEvent('contextmenu', { ...POINTER, button: 2, cancelable: true });

    host.dispatchEvent(rightClick);

    expect(calls.openMenu).toHaveBeenCalledExactlyOnceWith({ x: 30, y: 20 });
    expect(rightClick.defaultPrevented).toBe(true);
  });

  it('zooms in when the wheel goes up, without scrolling the page', () => {
    const wheel = new WheelEvent('wheel', { ...POINTER, deltaY: -100, cancelable: true });

    host.dispatchEvent(wheel);

    expect(calls.zoom).toHaveBeenCalledExactlyOnceWith({ x: 30, y: 20 }, expect.closeTo(1.16, 2));
    expect(wheel.defaultPrevented).toBe(true);
  });

  it('stops listening when the map closes', () => {
    stop();

    host.dispatchEvent(new MouseEvent('pointerdown', POINTER));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect([calls.press, calls.cancel].map(({ mock }) => mock.calls)).toEqual([[], []]);
    expect(observer.disconnect).toHaveBeenCalledOnce();
  });
});
