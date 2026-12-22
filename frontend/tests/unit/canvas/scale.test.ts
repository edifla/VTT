import { describe, expect, it } from 'vitest';
import { getCameraTransform } from '../../../src/canvas/scale';

describe('getCameraTransform', () => {
  it('places the camera corner at the corner of the screen', () => {
    const transform = getCameraTransform({ x: 100, y: 50, zoom: 2 });

    expect(transform.apply({ x: 100, y: 50 })).toMatchObject({ x: 0, y: 0 });
    expect(transform.apply({ x: 110, y: 60 })).toMatchObject({ x: 20, y: 20 });
  });

  it('shrinks the drawing for a texture with lower resolution', () => {
    const transform = getCameraTransform({ x: 0, y: 0, zoom: 1 }, 0.5);

    expect(transform.apply({ x: 100, y: 40 })).toMatchObject({ x: 50, y: 20 });
  });
});
