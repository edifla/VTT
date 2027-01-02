import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DarknessLayer } from '../../../src/canvas';

describe('limits of the shade', () => {
  let layer: DarknessLayer;

  beforeEach(() => {
    layer = new DarknessLayer({ width: 800, height: 600 });
  });

  it('clips the shade to the map for the GM, following the camera', () => {
    layer.setMapSize({ columns: 20, rows: 10 });
    layer.showWholeScene(true);

    layer.update({ render: vi.fn() }, { x: 100, y: 50, zoom: 2 });

    const [light, , mapArea] = layer.view.children;
    expect(light?.mask).toBe(mapArea);
    expect(mapArea?.getLocalBounds()).toMatchObject({ minX: 0, minY: 0, maxX: 1600, maxY: 800 });
    expect([mapArea?.scale, mapArea?.position]).toMatchObject([{ x: 2, y: 2 }, { x: -200, y: -100 }]);
  });

  it('does not clip or blur the shade of a player, which would show walls and the edge of the map', () => {
    layer.showWholeScene(true);

    layer.showWholeScene(false);

    const [light, sight] = layer.view.children;
    expect(light?.mask).toBeFalsy();
    expect([light, sight]).toMatchObject([
      { texture: { source: { scaleMode: 'nearest' } } }, { texture: { source: { scaleMode: 'nearest' } } },
    ]);
  });
});
