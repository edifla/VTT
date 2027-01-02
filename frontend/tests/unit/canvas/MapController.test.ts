import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MapController } from '../../../src/canvas/MapController';
import type { MapInput } from '../../../src/types/MapInput';
import { GOBLIN, SCENE, TORCH, WARRIOR } from '../../support/scene';

const SQUARE_ON_SCREEN = 40;
const INPUT: MapInput = { scene: SCENE, tokens: [WARRIOR, GOBLIN], lights: [TORCH], isGm: false, isLost: false, selectedId: null, margins: { left: 0, right: 0 } };

function at(column: number, row: number): { x: number; y: number } {
  return { x: (column + 0.5) * SQUARE_ON_SCREEN, y: (row + 0.5) * SQUARE_ON_SCREEN };
}

function createDrawing() {
  return { resize: vi.fn(), showScene: vi.fn(), showTokens: vi.fn(), showMarker: vi.fn(), showLights: vi.fn(), showSight: vi.fn(), moveCamera: vi.fn() };
}

describe('MapController', () => {
  let drawing: ReturnType<typeof createDrawing>;
  const actions = { onSelect: vi.fn(), onOpenMenu: vi.fn(), onMove: vi.fn() };
  let controller: MapController;

  beforeEach(() => {
    vi.resetAllMocks();
    drawing = createDrawing();
    controller = new MapController(drawing, actions);
    controller.resize({ width: 800, height: 600 });
    controller.update(INPUT);
  });

  it('moves only the mark while the token is dragged, and asks for the move on release', () => {
    const shown = drawing.showTokens.mock.calls.length;
    controller.press(at(7, 4));
    controller.drag(at(8, 5));
    const duringDrag = [drawing.showTokens.mock.calls.length, actions.onMove.mock.calls.length];

    controller.release();

    expect(duringDrag).toEqual([shown, 0]);
    expect(drawing.showMarker.mock.calls).toEqual([[{ square: { column: 8, row: 5 }, isBlocked: false }], [null]]);
    expect(actions.onSelect).toHaveBeenCalledExactlyOnceWith('warrior');
    expect(actions.onMove).toHaveBeenCalledExactlyOnceWith('warrior', { column: 8, row: 5 });
  });

  it.each([
    { name: 'on the same square', end: at(7, 4) },
    { name: 'outside the map', end: at(-1, 4) },
  ])('asks for nothing when the token is released $name', ({ end }) => {
    controller.press(at(7, 4));
    controller.drag(at(8, 4));
    controller.drag(end);

    controller.release();

    expect(actions.onMove).not.toHaveBeenCalled();
  });

  it('asks for nothing when the drag is cancelled', () => {
    controller.press(at(7, 4));
    controller.drag(at(8, 4));
    controller.cancel();

    controller.release();

    expect(actions.onMove).not.toHaveBeenCalled();
    expect(drawing.showMarker).toHaveBeenLastCalledWith(null);
  });

  it.each([{ start: at(12, 4), name: 'a token of someone else' }, { start: at(2, 2), name: 'the ground' }])(
    'moves the map when the player drags $name',
    ({ start }) => {
      controller.press(start);
      controller.drag({ x: start.x + SQUARE_ON_SCREEN, y: start.y });
      controller.release();

      expect(drawing.moveCamera).toHaveBeenLastCalledWith({ x: -80, y: 0, zoom: 0.5 });
      expect([actions.onSelect, actions.onMove].map(({ mock }) => mock.calls)).toEqual([[], []]);
    },
  );

  it('drags the token of the player when a token of someone else is on top', () => {
    controller.update({ ...INPUT, tokens: [WARRIOR, { ...GOBLIN, position: WARRIOR.position }] });
    controller.press(at(7, 4));
    controller.drag(at(8, 4));

    controller.release();

    expect(actions.onMove).toHaveBeenCalledExactlyOnceWith('warrior', { column: 8, row: 4 });
  });

  it('lets the GM drag any token', () => {
    controller.update({ ...INPUT, isGm: true });
    controller.press(at(12, 4));
    controller.drag(at(8, 4));

    controller.release();

    expect(drawing.showMarker).toHaveBeenCalledWith({ square: { column: 8, row: 4 }, isBlocked: false });
    expect(actions.onMove).toHaveBeenCalledExactlyOnceWith('goblin', { column: 8, row: 4 });
  });
});
