import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { listenToMapKeys } from '../../../src/canvas/mapKeys';
import { createOpenedMap } from '../../support/openedMap';

function press(target: HTMLElement, options: KeyboardEventInit): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { ...options, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

describe('listenToMapKeys', () => {
  let camera: ReturnType<typeof createOpenedMap>['camera'];
  let layer: HTMLElement;
  let stop: () => void;

  beforeEach(() => {
    ({ camera } = createOpenedMap());
    layer = document.createElement('div');
    stop = listenToMapKeys(layer, camera);
  });

  afterEach(() => { stop(); });

  it.each([
    { key: 'ArrowUp', direction: { x: 0, y: -1 } },
    { key: 'ArrowDown', direction: { x: 0, y: 1 } },
    { key: 'ArrowLeft', direction: { x: -1, y: 0 } },
    { key: 'ArrowRight', direction: { x: 1, y: 0 } },
  ])('moves the camera with $key', ({ key, direction }) => {
    const event = press(layer, { key });

    expect(camera.pan).toHaveBeenCalledExactlyOnceWith(direction);
    expect(event.defaultPrevented).toBe(true);
  });

  it.each([{ key: 'Enter' }, { key: 'ArrowLeft', altKey: true }, { key: 'ArrowLeft', ctrlKey: true }])(
    'leaves %o to the browser',
    (options) => {
      const event = press(layer, options);

      expect(camera.pan).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    },
  );

  it('does not move the camera when the focus is on something inside the map', () => {
    const token = layer.appendChild(document.createElement('button'));

    press(token, { key: 'ArrowRight' });

    expect(camera.pan).not.toHaveBeenCalled();
  });

  it('keeps the menu of the browser away from the map', () => {
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });

    layer.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it('receives the focus only while the map is open', () => {
    const whileOpen = layer.tabIndex;

    stop();
    press(layer, { key: 'ArrowRight' });

    expect([whileOpen, layer.tabIndex]).toEqual([0, -1]);
    expect(camera.pan).not.toHaveBeenCalled();
  });
});
