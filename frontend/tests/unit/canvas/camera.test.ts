import { describe, expect, it } from 'vitest';
import { fitCamera, getFreeArea, moveCameraBy, toSceneUnits, zoomCameraAt } from '../../../src/canvas/camera';

const GRID = { columns: 20, rows: 15 };

describe('camera', () => {
  it.each([
    { screen: { width: 800, height: 600 }, topLeft: { x: 0, y: 0 } },
    { screen: { width: 1000, height: 600 }, topLeft: { x: 100, y: 0 } },
    { screen: { width: 800, height: 700 }, topLeft: { x: 0, y: 50 } },
  ])('shows the whole map in the middle of $screen.width x $screen.height', ({ screen, topLeft }) => {
    const camera = fitCamera(GRID, { x: 0, y: 0, ...screen });

    expect(camera.zoom).toBe(0.5);
    expect(toSceneUnits(camera, topLeft).x).toBeCloseTo(0);
    expect(toSceneUnits(camera, topLeft).y).toBeCloseTo(0);
  });

  it('fits the map between the buttons and the open panel', () => {
    const area = getFreeArea({ width: 1268, height: 800 }, { left: 68, right: 400 });

    const camera = fitCamera(GRID, area);

    expect(area).toEqual({ x: 68, y: 0, width: 800, height: 800 });
    expect(toSceneUnits(camera, { x: 68, y: 100 })).toEqual({ x: 0, y: 0 });
    expect(toSceneUnits(camera, { x: 868, y: 700 })).toEqual({ x: 20, y: 15 });
  });

  it('uses the whole screen when the panel leaves no free area', () => {
    expect(getFreeArea({ width: 320, height: 480 }, { left: 68, right: 388 })).toEqual({ x: 0, y: 0, width: 320, height: 480 });
  });

  it('moves the map together with the pointer', () => {
    const camera = moveCameraBy({ x: 0, y: 0, zoom: 0.5 }, { x: 40, y: -40 });

    expect(toSceneUnits(camera, { x: 40, y: -40 })).toEqual({ x: 0, y: 0 });
  });

  it('keeps the point under the pointer when it zooms', () => {
    const before = { x: 30, y: 10, zoom: 0.5 };

    const after = zoomCameraAt(before, { x: 200, y: 100 }, 2);

    expect(after.zoom).toBe(1);
    expect(toSceneUnits(after, { x: 200, y: 100 })).toEqual(toSceneUnits(before, { x: 200, y: 100 }));
  });

  it.each([{ factor: 1000, zoom: 3 }, { factor: 0.0001, zoom: 0.1 }])('limits the zoom to $zoom', ({ factor, zoom }) => {
    expect(zoomCameraAt({ x: 0, y: 0, zoom: 1 }, { x: 0, y: 0 }, factor).zoom).toBe(zoom);
  });
});
