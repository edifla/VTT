import { describe, expect, it } from 'vitest';
import { getLightLevel, getSquareCenter } from '../../src/index.js';
import { createTorch, createWall } from '../support/builders.js';

describe('getLightLevel', () => {
  it.each([
    { squares: 0, level: 'bright' },
    { squares: 1, level: 'bright' },
    { squares: 4, level: 'bright' },
    { squares: 5, level: 'dim' },
    { squares: 8, level: 'dim' },
    { squares: 9, level: 'dark' },
  ])('is $level at $squares squares from a torch', ({ squares, level }) => {
    const point = getSquareCenter({ column: squares, row: 0 });

    const result = getLightLevel(point, { lights: [createTorch()], walls: [] });

    expect(result).toBe(level);
  });

  it('measures the reach in a straight line on diagonals', () => {
    const point = getSquareCenter({ column: 3, row: 3 });

    const result = getLightLevel(point, { lights: [createTorch()], walls: [] });

    expect(result).toBe('dim');
  });

  it('is dark behind a wall', () => {
    const walls = [createWall([2, 0], [2, 1])];

    const result = getLightLevel({ x: 2.5, y: 0.5 }, { lights: [createTorch()], walls });

    expect(result).toBe('dark');
  });

  it('does not light a point that lies on a wall', () => {
    const walls = [createWall([2, 0], [2, 1])];

    expect(getLightLevel({ x: 2, y: 0.5 }, { lights: [createTorch()], walls })).toBe('dark');
  });

  it('gives no light from a torch placed exactly on a wall', () => {
    const lights = [createTorch({ position: { x: 2, y: 0.5 } })];
    const walls = [createWall([2, 0], [2, 1])];

    expect(getLightLevel({ x: 3.5, y: 0.5 }, { lights, walls })).toBe('dark');
  });

  it('is dark when the torch is out', () => {
    const lights = [createTorch({ isLit: false })];

    expect(getLightLevel({ x: 0.5, y: 0.5 }, { lights, walls: [] })).toBe('dark');
  });

  it('keeps the clearest level when lights overlap', () => {
    const lights = [createTorch(), createTorch({ position: { x: 7.5, y: 0.5 } })];

    expect(getLightLevel({ x: 6.5, y: 0.5 }, { lights, walls: [] })).toBe('bright');
  });

  it('gives only dim light when the bright radius is zero', () => {
    const lights = [createTorch({ brightRadius: 0 })];

    expect(getLightLevel({ x: 0.5, y: 0.5 }, { lights, walls: [] })).toBe('dim');
  });
});
