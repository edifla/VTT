import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MapController } from '../../../src/canvas/MapController';
import type { MapInput } from '../../../src/types/MapInput';
import { GOBLIN, SCENE, TORCH, WARRIOR } from '../../support/scene';

const SQUARE_ON_SCREEN = 40;
const INPUT: MapInput = { scene: SCENE, tokens: [WARRIOR, GOBLIN], lights: [TORCH], isGm: true, isLost: false, selectedId: null, margins: { left: 0, right: 0 } };

function at(column: number, row: number): { x: number; y: number } {
  return { x: (column + 0.5) * SQUARE_ON_SCREEN, y: (row + 0.5) * SQUARE_ON_SCREEN };
}

describe('token under the pointer', () => {
  const drawing = { resize: vi.fn(), showScene: vi.fn(), showTokens: vi.fn(), showMarker: vi.fn(), showLights: vi.fn(), showSight: vi.fn(), moveCamera: vi.fn() };
  const actions = { onSelect: vi.fn(), onOpenMenu: vi.fn(), onMove: vi.fn() };
  let controller: MapController;

  beforeEach(() => {
    vi.resetAllMocks();
    controller = new MapController(drawing, actions);
    controller.resize({ width: 800, height: 600 });
    controller.update(INPUT);
  });

  it('opens the menu of the token for the GM, without selecting it', () => {
    controller.openMenu(at(12, 4));

    expect(actions.onOpenMenu).toHaveBeenCalledExactlyOnceWith('goblin');
    expect(actions.onSelect).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'on the ground', isGm: true, place: at(2, 2) },
    { name: 'for a player, even on their own token', isGm: false, place: at(7, 4) },
  ])('opens no menu $name', ({ isGm, place }) => {
    controller.update({ ...INPUT, tokens: [{ ...WARRIOR, isMine: true }], isGm });

    controller.openMenu(place);

    expect(actions.onOpenMenu).not.toHaveBeenCalled();
  });

  it('selects but does not drag a token while the connection is lost', () => {
    controller.update({ ...INPUT, isLost: true });
    controller.press(at(7, 4));
    controller.drag(at(8, 4));

    controller.release();

    expect(actions.onSelect).toHaveBeenCalledExactlyOnceWith('warrior');
    expect(drawing.showMarker).not.toHaveBeenCalledWith(expect.objectContaining({ square: expect.anything() as unknown }));
    expect(actions.onMove).not.toHaveBeenCalled();
  });

  it('cancels a token drag when the connection falls', () => {
    controller.press(at(7, 4));
    controller.drag(at(8, 4));
    controller.update({ ...INPUT, isLost: true });

    controller.release();

    expect(drawing.showMarker).toHaveBeenLastCalledWith(null);
    expect(actions.onMove).not.toHaveBeenCalled();
  });

  it('says whether there was a drag to cancel', () => {
    controller.press(at(7, 4));

    const results = [controller.cancel(), controller.cancel()];

    expect(results).toEqual([true, false]);
  });
});
