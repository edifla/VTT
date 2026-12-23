import { Assets, Texture } from 'pixi.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GroundLayer } from '../../../src/canvas/GroundLayer';
import { SCENE } from '../../support/scene';

function createTexture(): Texture & Record<string, unknown> {
  const details: Record<string, unknown> = {};
  return Object.assign(new Texture(), details);
}

describe('GroundLayer', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it('stretches the image over the scene and asks for a new drawing', async () => {
    vi.spyOn(Assets, 'load').mockResolvedValue(createTexture());
    const onChange = vi.fn();
    const ground = new GroundLayer(onChange);

    ground.show(SCENE);
    await vi.waitFor(() => { expect(onChange).toHaveBeenCalledOnce(); });

    expect(ground.view.children[0]).toMatchObject({ width: 1600, height: 1200 });
  });

  it('keeps the grid when the image does not load', async () => {
    const loading = Promise.reject(new Error('Not found'));
    vi.spyOn(Assets, 'load').mockReturnValue(loading);
    const onChange = vi.fn();
    const ground = new GroundLayer(onChange);

    ground.show(SCENE);
    await loading.catch(() => undefined);

    expect(ground.view.children).toHaveLength(2);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('replaces the previous scene', () => {
    vi.spyOn(Assets, 'load').mockResolvedValue(createTexture());
    const ground = new GroundLayer(vi.fn());
    ground.show(SCENE);
    const [previous] = ground.view.children;

    ground.show({ ...SCENE });

    expect(previous?.destroyed).toBe(true);
    expect(ground.view.children).toHaveLength(2);
  });
});
