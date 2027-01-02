import type { RenderOptions } from 'pixi.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DarknessLayer } from '../../../src/canvas';

const CAMERA = { x: 0, y: 0, zoom: 1 };
const SCREEN = { width: 800, height: 600 };
const TORCH = { position: { x: 5, y: 5 }, brightRadius: 4, dimRadius: 8, isLit: true };
const AREA = { bounds: { topLeft: { x: 0, y: 0 }, bottomRight: { x: 20, y: 20 } }, walls: [] };

describe('DarknessLayer', () => {
  const render = vi.fn<(options: RenderOptions) => void>();
  let layer: DarknessLayer;

  beforeEach(() => {
    render.mockClear();
    layer = new DarknessLayer(SCREEN);
    layer.setLights({ lights: [TORCH], walls: [] });
    layer.setViewers([{ x: 5, y: 5 }], AREA);
    layer.update({ render }, CAMERA);
  });

  it('draws light and sight at half resolution', () => {
    const [light, sight] = layer.view.children;

    expect([light, sight]).toMatchObject([{ texture: { width: 400, height: 300 } }, { texture: { width: 400, height: 300 } }]);
    expect(render).toHaveBeenCalledTimes(2);
  });

  it('draws nothing when nothing changed', () => {
    layer.update({ render }, { ...CAMERA });

    expect(render).toHaveBeenCalledTimes(2);
  });

  it('draws only the sight when a token moves', () => {
    layer.setViewers([{ x: 6, y: 5 }], AREA);

    layer.update({ render }, CAMERA);

    expect(render).toHaveBeenCalledTimes(3);
  });

  it.each([{ x: 1 }, { y: 1 }, { zoom: 2 }])('draws both when the camera changes %o', (change) => {
    layer.update({ render }, { ...CAMERA, ...change });

    expect(render).toHaveBeenCalledTimes(4);
  });

  it('draws both again after the browser loses the textures', () => {
    layer.refresh();

    layer.update({ render }, CAMERA);

    expect(render).toHaveBeenCalledTimes(4);
  });

  it('gives no shape to a torch that is out', () => {
    layer.setLights({ lights: [{ ...TORCH, isLit: false }], walls: [] });

    layer.update({ render }, CAMERA);

    expect(render.mock.lastCall).toMatchObject([{ container: { children: [] } }]);
  });

  it('follows the size of the screen', () => {
    layer.resize({ width: 1000, height: 500 });

    layer.update({ render }, CAMERA);

    expect(layer.view.children[0]).toMatchObject({ width: 1000, height: 500 });
    expect(render).toHaveBeenCalledTimes(4);
  });

  it('hides everything out of light and sight from a player', () => {
    layer.showWholeScene(false);

    expect(layer.view.children).toMatchObject([{ alpha: 1, visible: true }, { alpha: 1, visible: true }, { visible: false }]);
  });

  it('gives the GM a translucent shade and no limit of sight', () => {
    layer.showWholeScene(true);

    const [light, sight] = layer.view.children;

    expect(light?.alpha).toBeGreaterThan(0);
    expect(light?.alpha).toBeLessThan(1);
    expect(sight?.visible).toBe(false);
  });

  it('releases its textures', () => {
    const [light] = layer.view.children;

    layer.destroy();

    expect(light?.destroyed).toBe(true);
    expect(layer.view.destroyed).toBe(true);
  });
});
