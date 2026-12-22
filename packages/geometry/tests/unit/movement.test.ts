import { describe, expect, it } from 'vitest';
import { isMovementBlocked } from '../../src/index.js';
import { createWall } from '../support/builders.js';

const WALL = createWall([5, 2], [5, 6]);

describe('isMovementBlocked', () => {
  it.each([
    { name: 'crosses the wall', from: { column: 4, row: 3 }, to: { column: 5, row: 3 }, expected: true },
    { name: 'crosses it from the other side', from: { column: 5, row: 3 }, to: { column: 4, row: 3 }, expected: true },
    { name: 'crosses it from far away', from: { column: 0, row: 3 }, to: { column: 19, row: 4 }, expected: true },
    { name: 'touches the end of the wall', from: { column: 4, row: 1 }, to: { column: 5, row: 2 }, expected: true },
    { name: 'goes around the wall', from: { column: 4, row: 1 }, to: { column: 5, row: 1 }, expected: false },
    { name: 'follows the wall', from: { column: 4, row: 2 }, to: { column: 4, row: 5 }, expected: false },
    { name: 'stops before the wall', from: { column: 0, row: 3 }, to: { column: 4, row: 3 }, expected: false },
  ])('is $expected when the path $name', ({ from, to, expected }) => {
    expect(isMovementBlocked(from, to, [WALL])).toBe(expected);
  });

  it('is blocked by a wall that lies along the path', () => {
    const wall = createWall([2.5, 0.5], [3.5, 0.5]);

    const isBlocked = isMovementBlocked({ column: 0, row: 0 }, { column: 5, row: 0 }, [wall]);

    expect(isBlocked).toBe(true);
  });

  it('does not let a token slip through the corner of two walls', () => {
    const corner = [createWall([5, 0], [5, 5]), createWall([5, 5], [9, 5])];

    const isBlocked = isMovementBlocked({ column: 4, row: 5 }, { column: 5, row: 4 }, corner);

    expect(isBlocked).toBe(true);
  });

  it('is free without walls', () => {
    expect(isMovementBlocked({ column: 0, row: 0 }, { column: 9, row: 9 }, [])).toBe(false);
  });
});
