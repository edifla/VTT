import { Graphics } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { createLightShape, createSightShape } from '../../../src/canvas/lightShapes';
import { SQUARE_SIZE } from '../../../src/canvas/scale';

const TORCH = { position: { x: 10, y: 10 }, brightRadius: 4, dimRadius: 8, isLit: true };
const WALL = { from: { x: 12, y: 0 }, to: { x: 12, y: 20 } };
const BOUNDS = { topLeft: { x: 0, y: 0 }, bottomRight: { x: 20, y: 20 } };

function toPixel(x: number, y: number) {
  return { x: x * SQUARE_SIZE, y: y * SQUARE_SIZE };
}

describe('light shapes', () => {
  it('covers what is in sight and leaves out what is behind a wall', () => {
    const shape = createSightShape(TORCH.position, { bounds: BOUNDS, walls: [WALL] });

    expect(shape.containsPoint(toPixel(11, 10))).toBe(true);
    expect(shape.containsPoint(toPixel(13, 10))).toBe(false);
  });

  it('limits the glow of a torch to what it reaches', () => {
    const light = createLightShape(TORCH, [WALL]);

    const [reach, glow] = light.children;

    expect(glow?.mask).toBe(reach);
    expect(reach instanceof Graphics && reach.containsPoint(toPixel(13, 10))).toBe(false);
  });

  it('draws the glow up to the dim radius', () => {
    const light = createLightShape(TORCH, []);

    const glow = light.children[1];

    expect(glow instanceof Graphics && glow.containsPoint(toPixel(17.9, 10))).toBe(true);
    expect(glow instanceof Graphics && glow.containsPoint(toPixel(18.1, 10))).toBe(false);
  });

  it.each([
    { name: 'to the left', from: { x: 1, y: 0 }, to: { x: 1, y: 20 } },
    { name: 'to the right', from: { x: 19, y: 0 }, to: { x: 19, y: 20 } },
    { name: 'above', from: { x: 0, y: 1 }, to: { x: 20, y: 1 } },
    { name: 'below', from: { x: 0, y: 19 }, to: { x: 20, y: 19 } },
  ])('is not affected by a wall out of reach $name', ({ from, to }) => {
    const light = createLightShape(TORCH, [{ from, to }]);

    const bounds = light.children[0]?.getLocalBounds();

    expect(bounds?.width).toBeCloseTo(16 * SQUARE_SIZE);
    expect(bounds?.height).toBeCloseTo(16 * SQUARE_SIZE);
  });
});
