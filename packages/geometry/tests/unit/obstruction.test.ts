import { describe, expect, it } from 'vitest';
import { isObstructionVisible } from '../../src/index.js';
import type { LightSource } from '../../src/index.js';

const WALL = { from: { x: 10, y: 3 }, to: { x: 10, y: 12 } };
const FROM = { column: 7, row: 4 };
const ACROSS = { column: 12, row: 4 };

function createLight(x: number, y: number, isLit = true): LightSource {
  return { position: { x, y }, brightRadius: 2, dimRadius: 4, isLit };
}

describe('isObstructionVisible', () => {
  it.each([
    { name: 'the wall is lit on the side of the token', lights: [createLight(8.5, 4.5)], expected: true },
    { name: 'the wall is in the dark', lights: [], expected: false },
    { name: 'the light is out', lights: [createLight(8.5, 4.5, false)], expected: false },
    { name: 'only the other side is lit', lights: [createLight(11.5, 4.5)], expected: false },
    { name: 'the light does not reach the wall', lights: [createLight(4, 4.5)], expected: false },
  ])('is $expected when $name', ({ lights, expected }) => {
    expect(isObstructionVisible(FROM, ACROSS, { lights, walls: [WALL] })).toBe(expected);
  });

  it('considers the first wall on the way, and not a lit one behind it', () => {
    const second = { from: { x: 14, y: 3 }, to: { x: 14, y: 12 } };
    const surroundings = { lights: [createLight(13, 4.5)], walls: [second, WALL] };

    expect(isObstructionVisible(FROM, { column: 16, row: 4 }, surroundings)).toBe(false);
  });

  it('sees the lit tip of a wall and a wall that lies along the path', () => {
    const lights = [createLight(8.5, 3), createLight(8.5, 4.5)];
    const along = { from: { x: 9, y: 4.5 }, to: { x: 11, y: 4.5 } };

    const tip = isObstructionVisible(FROM, { column: 12, row: 1 }, { lights, walls: [WALL] });
    const lying = isObstructionVisible(FROM, ACROSS, { lights, walls: [along] });

    expect([tip, lying]).toEqual([true, true]);
  });

  it('is false when nothing is on the way', () => {
    const surroundings = { lights: [createLight(8.5, 4.5)], walls: [WALL] };

    expect(isObstructionVisible(FROM, { column: 8, row: 4 }, surroundings)).toBe(false);
  });
});
