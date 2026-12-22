import { describe, expect, it } from 'vitest';
import { createTestScene } from '../../src/testScene.ts';

describe('createTestScene', () => {
  it('has the size and lights required by SC-004', () => {
    const { size, surroundings } = createTestScene();

    expect(size).toBe(100);
    expect(surroundings.lights).toHaveLength(20);
    expect(surroundings.lights.every(({ isLit }) => isLit)).toBe(true);
    expect(surroundings.walls).toHaveLength(200);
  });

  it('is always the same scene', () => {
    expect(createTestScene()).toEqual(createTestScene());
  });
});
