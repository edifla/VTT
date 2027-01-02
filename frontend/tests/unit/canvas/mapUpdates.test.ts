import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MapController } from '../../../src/canvas/MapController';
import type { MapInput } from '../../../src/types/MapInput';
import { GOBLIN, SCENE, TORCH, WARRIOR } from '../../support/scene';

const INPUT: MapInput = { scene: SCENE, tokens: [WARRIOR], lights: [TORCH], isGm: false, isLost: false, selectedId: null, margins: { left: 0, right: 0 } };

describe('updates of the map', () => {
  const drawing = { resize: vi.fn(), showScene: vi.fn(), showTokens: vi.fn(), showMarker: vi.fn(), showLights: vi.fn(), showSight: vi.fn(), moveCamera: vi.fn() };
  let controller: MapController;

  beforeEach(() => {
    vi.resetAllMocks();
    controller = new MapController(drawing, { onSelect: vi.fn(), onOpenMenu: vi.fn(), onMove: vi.fn() });
    controller.resize({ width: 800, height: 600 });
    controller.update(INPUT);
  });

  it('draws the scene again only when it changes', () => {
    controller.update({ ...INPUT, selectedId: 'warrior' });

    expect(drawing.showScene).toHaveBeenCalledExactlyOnceWith(SCENE);
    expect(drawing.showTokens).toHaveBeenLastCalledWith(INPUT.tokens, 'warrior');
  });

  it('draws light and sight from the tokens of the player only', () => {
    controller.update({ ...INPUT, tokens: [WARRIOR, GOBLIN] });

    expect(drawing.showLights).toHaveBeenCalledExactlyOnceWith({ lights: [TORCH], walls: SCENE.walls }, false);
    expect(drawing.showSight).toHaveBeenLastCalledWith([{ x: 7.5, y: 4.5 }], {
      bounds: { topLeft: { x: 0, y: 0 }, bottomRight: { x: 20, y: 15 } }, walls: SCENE.walls,
    });
  });

  it('gives no sight to a player without a token', () => {
    controller.update({ ...INPUT, tokens: [GOBLIN] });

    expect(drawing.showSight).toHaveBeenLastCalledWith([], expect.anything());
  });

  it('draws the light again when a torch changes, but not when a token moves', () => {
    controller.update({ ...INPUT, lights: [{ ...TORCH }], tokens: [{ ...WARRIOR, position: { column: 6, row: 4 } }] });
    const afterMove = [drawing.showLights.mock.calls.length, drawing.showSight.mock.calls.length];

    controller.update({ ...INPUT, lights: [{ ...TORCH, isLit: false }] });

    expect(afterMove).toEqual([1, 2]);
    expect(drawing.showLights).toHaveBeenCalledTimes(2);
  });

  it('draws light and sight again when the walls change', () => {
    controller.update({ ...INPUT, scene: { ...SCENE, walls: [] } });

    expect(drawing.showLights).toHaveBeenLastCalledWith({ lights: [TORCH], walls: [] }, false);
    expect(drawing.showSight).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ walls: [] }));
  });

  it('shows the whole scene to the GM', () => {
    controller.update({ ...INPUT, scene: { ...SCENE }, isGm: true });

    expect(drawing.showLights).toHaveBeenLastCalledWith(expect.anything(), true);
  });

  it('keeps the camera when the same scene arrives again', () => {
    controller.zoom({ x: 0, y: 0 }, 2);
    const moves = drawing.moveCamera.mock.calls.length;

    controller.update({ ...INPUT, scene: { ...SCENE } });

    expect(drawing.moveCamera).toHaveBeenCalledTimes(moves);
  });
});
