import { describe, expect, it } from 'vitest';
import { isSquareVisible } from '../../src/index.js';
import { createTorch, createWall } from '../support/builders.js';

const VIEWER = { column: 0, row: 0 };
const TARGET = { column: 4, row: 0 };

describe('isSquareVisible', () => {
  it('shows a lit square in the line of sight', () => {
    const sight = { viewers: [VIEWER], lights: [createTorch()], walls: [] };

    expect(isSquareVisible(TARGET, sight)).toBe(true);
  });

  it('hides a square in the dark', () => {
    const sight = { viewers: [VIEWER], lights: [createTorch({ isLit: false })], walls: [] };

    expect(isSquareVisible(TARGET, sight)).toBe(false);
  });

  it('hides a lit square behind a wall', () => {
    const lights = [createTorch({ position: { x: 5.5, y: 0.5 } })];
    const sight = { viewers: [VIEWER], lights, walls: [createWall([2, -5], [2, 5])] };

    expect(isSquareVisible(TARGET, sight)).toBe(false);
  });

  it('hides a square in sight whose light is blocked', () => {
    const lights = [createTorch({ position: { x: 7.5, y: 0.5 } })];
    const sight = { viewers: [VIEWER], lights, walls: [createWall([6, -5], [6, 5])] };

    expect(isSquareVisible(TARGET, sight)).toBe(false);
  });

  it('hides a square that touches the far side of a wall', () => {
    const lights = [createTorch({ position: { x: 1.5, y: 0.5 } })];
    const sight = { viewers: [{ column: 3, row: 0 }], lights, walls: [createWall([4, -5], [4, 5])] };

    expect(isSquareVisible(TARGET, sight)).toBe(false);
  });

  it.each([
    { side: 'top left', x: -1, y: -1 },
    { side: 'top right', x: 1, y: -1 },
    { side: 'bottom left', x: -1, y: 1 },
    { side: 'bottom right', x: 1, y: 1 },
  ])('shows a square when only its $side corner is lit and in sight', ({ x, y }) => {
    const lights = [createTorch({ position: { x: 4.5 + x, y: 0.5 + y } })];
    const walls = [createWall([4.5 + x * 2.4, 0.5 - y * 2], [4.5 - x * 2, 0.5 + y * 2.4])];
    const sight = { viewers: [{ column: 4 + x, row: y }], lights, walls };

    expect(isSquareVisible(TARGET, sight)).toBe(true);
  });

  it('shows a square when only its center is lit and in sight', () => {
    const lights = [createTorch({ position: { x: 2.5, y: 0.5 } })];
    const walls = [createWall([4, -5], [4, 0.4]), createWall([4, 0.6], [4, 5])];
    const sight = { viewers: [{ column: 2, row: 0 }], lights, walls };

    expect(isSquareVisible(TARGET, sight)).toBe(true);
  });

  it('shows a square when only one of its corners is in sight', () => {
    const sight = { viewers: [VIEWER], lights: [createTorch()], walls: [createWall([4, 0.3], [4, 5])] };

    expect(isSquareVisible(TARGET, sight)).toBe(true);
  });

  it('needs the same point to be lit and in sight', () => {
    const lights = [createTorch({ position: { x: 4.5, y: 3.5 }, brightRadius: 3, dimRadius: 3 })];
    const sight = { viewers: [VIEWER], lights, walls: [createWall([4, 0.3], [5, 0.3])] };

    expect(isSquareVisible(TARGET, sight)).toBe(true);
    expect(isSquareVisible(TARGET, { ...sight, walls: [createWall([3, 0.3], [3, 5]), ...sight.walls] })).toBe(false);
  });

  it('combines what all viewers see', () => {
    const walls = [createWall([2, -5], [2, 5])];
    const sight = { viewers: [VIEWER, { column: 5, row: 0 }], lights: [createTorch({ position: { x: 5.5, y: 0.5 } })], walls };

    expect(isSquareVisible(TARGET, sight)).toBe(true);
  });

  it('shows nothing without viewers', () => {
    const sight = { viewers: [], lights: [createTorch()], walls: [] };

    expect(isSquareVisible(TARGET, sight)).toBe(false);
  });
});
