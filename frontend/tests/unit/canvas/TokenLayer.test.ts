import { Assets } from 'pixi.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TokenLayer } from '../../../src/canvas/TokenLayer';
import { GOBLIN, WARRIOR } from '../../support/scene';

const MOVED = { ...WARRIOR, position: { column: 9, row: 4 } };

describe('TokenLayer', () => {
  let layer: TokenLayer;
  const getPlaces = (): number[] => layer.view.children.map(({ x }) => x);

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(Assets, 'load').mockRejectedValue(new Error('No image'));
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    layer = new TokenLayer(vi.fn());
    layer.show([WARRIOR, GOBLIN], null);
  });

  it('places each token in the middle of its square, without moving', () => {
    const isMoving = layer.advance(1000);

    expect(getPlaces()).toEqual([600, 1000]);
    expect(isMoving).toBe(false);
  });

  it('slides a token to its new square and stops there', () => {
    layer.show([MOVED, GOBLIN], 'warrior');
    const steps = [1000, 1090, 1180].map((now) => ({ isMoving: layer.advance(now), x: getPlaces()[0] }));

    expect(steps).toEqual([{ isMoving: true, x: 600 }, { isMoving: true, x: 680 }, { isMoving: false, x: 760 }]);
  });

  it('removes a token that is no longer visible', () => {
    layer.show([WARRIOR], null);

    expect(getPlaces()).toEqual([600]);
  });
});
