import { beforeEach, describe, expect, it } from 'vitest';
import { CameraControl } from '../../../src/canvas/CameraControl';
import { toSceneUnits } from '../../../src/canvas/camera';
import type { Camera } from '../../../src/types/Camera';

const SCREEN = { width: 1268, height: 600 };
const MARGINS = { left: 68, right: 400 };
const CENTER = { x: 468, y: 300 };
const GRID = { columns: 20, rows: 15 };

describe('CameraControl', () => {
  let shown: Camera[];
  let control: CameraControl;

  beforeEach(() => {
    shown = [];
    control = new CameraControl((camera) => { shown.push(camera); });
    control.setMargins(MARGINS);
    control.resize(SCREEN);
    control.openScene(GRID);
  });

  it('opens the scene with the whole map in the free area', () => {
    expect(shown).toEqual([{ x: -136, y: 0, zoom: 0.5 }]);
  });

  it.each([{ action: 'zoomIn' as const, zoom: 0.625 }, { action: 'zoomOut' as const, zoom: 0.4 }])(
    'uses $action around the center of the free area',
    ({ action, zoom }) => {
      const before = toSceneUnits(control.current, CENTER);

      control[action]();

      const after = toSceneUnits(control.current, CENTER);
      expect(control.current.zoom).toBeCloseTo(zoom);
      expect(after.x).toBeCloseTo(before.x);
      expect(after.y).toBeCloseTo(before.y);
    },
  );

  it('shows the whole map again after the camera moves', () => {
    const initial = control.current;
    control.zoomIn();
    control.pan({ x: 1, y: 1 });

    control.showWholeMap();

    expect(control.current).toEqual(initial);
  });

  it.each([
    { name: 'right', direction: { x: 1, y: 0 }, movement: { x: 160, y: 0 } },
    { name: 'left', direction: { x: -1, y: 0 }, movement: { x: -160, y: 0 } },
    { name: 'down', direction: { x: 0, y: 1 }, movement: { x: 0, y: 120 } },
  ])('shows a tenth of the free area more to the $name', ({ direction, movement }) => {
    const { x, y, zoom } = control.current;

    control.pan(direction);

    expect(control.current).toEqual({ x: x + movement.x, y: y + movement.y, zoom });
  });

  it('keeps the map in place when the panel opens or collapses', () => {
    const before = control.current;

    control.setMargins({ left: 68, right: 68 });

    expect(control.current).toBe(before);
    expect(shown).toHaveLength(1);
  });

  it('waits for the screen and the scene before it moves', () => {
    const early = new CameraControl((camera) => { shown.push(camera); });

    early.pan({ x: 1, y: 0 });
    early.zoomIn();
    early.showWholeMap();

    expect(shown).toHaveLength(1);
  });
});
