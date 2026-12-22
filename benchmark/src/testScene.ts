import type { LightSource, Segment } from '@vtt/geometry';
import type { TestScene } from './types/TestScene.ts';

const SIZE = 100;
const LIGHT_COUNT = 20;
const WALL_COUNT = 200;
const LONGEST_WALL = 6;
const HALF_SQUARE = 0.5;
const SEED = 2026;
const MULTIPLIER = 48_271;
const MODULUS = 2_147_483_647;

function createPicker(seed: number): (limit: number) => number {
  let state = seed;
  return (limit) => {
    state = (state * MULTIPLIER) % MODULUS;
    return Math.floor((state / MODULUS) * limit);
  };
}

function createWall(pick: (limit: number) => number): Segment {
  const from = { x: pick(SIZE), y: pick(SIZE) };
  const length = 1 + pick(LONGEST_WALL);
  const isHorizontal = pick(1 + 1) === 0;
  const to = isHorizontal ? { x: from.x + length, y: from.y } : { x: from.x, y: from.y + length };
  return { from, to };
}

function createTorch(pick: (limit: number) => number): LightSource {
  const position = { x: pick(SIZE) + HALF_SQUARE, y: pick(SIZE) + HALF_SQUARE };
  return { position, brightRadius: 4, dimRadius: 8, isLit: true };
}

export function createTestScene(): TestScene {
  const pick = createPicker(SEED);
  const walls = Array.from({ length: WALL_COUNT }, () => createWall(pick));
  const lights = Array.from({ length: LIGHT_COUNT }, () => createTorch(pick));
  const bounds = { topLeft: { x: 0, y: 0 }, bottomRight: { x: SIZE, y: SIZE } };
  return { size: SIZE, surroundings: { lights, walls }, area: { bounds, walls } };
}
