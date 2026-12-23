import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MapController } from '../../../src/canvas/MapController';
import type { MapInput } from '../../../src/types/MapInput';
import { SCENE, TORCH, WARRIOR } from '../../support/scene';

const INPUT: MapInput = { scene: SCENE, tokens: [WARRIOR], lights: [TORCH], isGm: false, selectedId: null };

describe('updates of the map', () => {
  const drawing = { resize: vi.fn(), showScene: vi.fn(), showTokens: vi.fn(), showMarker: vi.fn(), moveCamera: vi.fn() };
  let controller: MapController;

  beforeEach(() => {
    vi.resetAllMocks();
    controller = new MapController(drawing, { onSelect: vi.fn(), onMove: vi.fn() });
    controller.resize({ width: 800, height: 600 });
    controller.update(INPUT);
  });

  it('draws the scene again only when it changes', () => {
    controller.update({ ...INPUT, selectedId: 'warrior' });

    expect(drawing.showScene).toHaveBeenCalledExactlyOnceWith(SCENE);
    expect(drawing.showTokens).toHaveBeenLastCalledWith(INPUT.tokens, 'warrior');
  });

  it('keeps the camera when the same scene arrives again', () => {
    controller.zoom({ x: 0, y: 0 }, 2);
    const moves = drawing.moveCamera.mock.calls.length;

    controller.update({ ...INPUT, scene: { ...SCENE } });

    expect(drawing.moveCamera).toHaveBeenCalledTimes(moves);
  });
});
