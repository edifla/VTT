import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CameraControl } from '../../../src/canvas/CameraControl';
import { toSceneUnits } from '../../../src/canvas/camera';
import type { Camera } from '../../../src/types/Camera';

const SCREEN = { width: 1268, height: 600 };
const MARGINS = { left: 68, right: 400 };
const CENTER = { x: 468, y: 300 };
const GRID = { columns: 20, rows: 15 };

describe('camera that the tokens use', () => {
  let shown: Camera[];
  let control: CameraControl;

  beforeEach(() => {
    shown = [];
    control = new CameraControl((camera) => { shown.push(camera); });
    control.setMargins(MARGINS);
    control.resize(SCREEN);
    control.openScene(GRID);
  });

  it('goes to a square outside the free area and stays still when it is already there', () => {
    control.reveal({ column: 0, row: 0 });
    const whileVisible = control.current;
    control.moveBy({ x: 300, y: 0 });

    control.reveal({ column: 19, row: 14 });

    expect(whileVisible).toBe(shown[0]);
    const center = toSceneUnits(control.current, CENTER);
    expect([center.x, center.y]).toEqual([19.5, 14.5]);
  });

  it('tells each follower where the camera is until it stops following', () => {
    const follower = vi.fn();
    const stop = control.follow(follower);
    control.moveBy({ x: 10, y: 0 });

    stop();
    control.moveBy({ x: 10, y: 0 });

    expect(follower.mock.calls).toEqual([[shown[0]], [shown[1]]]);
  });
});
