import { describe, expect, it } from 'vitest';
import { EXAMPLE_SCENE } from '../../../src/data/exampleWorld.js';
import { sceneFileSchema } from '../../../src/data/schemas/sceneFileSchema.js';
import { sessionsFileSchema } from '../../../src/data/schemas/sessionsFileSchema.js';
import { worldFileSchema } from '../../../src/data/schemas/worldFileSchema.js';
import type { StoredParticipant } from '../../../src/types/StoredParticipant.js';
import { ANA, GM } from '../../support/participants.js';

const GM_V1 = { id: 'gm', name: 'Mestre', role: 'gm', passwordHash: 'hash' };
const [TOKEN] = EXAMPLE_SCENE.tokens;
const [LIGHT] = EXAMPLE_SCENE.lights;
const [WALL] = EXAMPLE_SCENE.walls;

function acceptsWorld(participants: StoredParticipant[]): boolean {
  return worldFileSchema.safeParse({ schemaVersion: 2, participants }).success;
}

describe('world file', () => {
  it.each([
    { name: 'nobody', participants: [], expected: true },
    { name: 'the GM and a player', participants: [GM, ANA], expected: true },
    { name: 'a player without a GM', participants: [ANA], expected: false },
    { name: 'two GMs', participants: [GM, { ...GM, id: 'gm-2', name: 'Outro' }], expected: false },
    { name: 'a GM without a password', participants: [{ ...GM, passwordHash: null }], expected: false },
    { name: 'a repeated id', participants: [GM, ANA, { ...ANA, name: 'Bia' }], expected: false },
    { name: 'a name repeated in another case', participants: [GM, ANA, { ...ANA, id: 'a2', name: 'ANA' }], expected: false },
  ])('is $expected with $name', ({ participants, expected }) => {
    expect(acceptsWorld(participants)).toBe(expected);
  });

  it.each([
    { name: 'two GMs', participants: [GM_V1, { ...GM_V1, id: 'gm-2', name: 'Outro' }] },
    { name: 'a GM without a password', participants: [{ ...GM_V1, passwordHash: null }] },
  ])('refuses $name in the first version too', ({ participants }) => {
    expect(worldFileSchema.safeParse({ schemaVersion: 1, participants: [GM_V1] }).success).toBe(true);
    expect(worldFileSchema.safeParse({ schemaVersion: 1, participants }).success).toBe(false);
  });

  it('refuses a participant without a color in the current version', () => {
    expect(worldFileSchema.safeParse({ schemaVersion: 2, participants: [GM_V1] }).success).toBe(false);
  });

  it('compares accented names written in different ways', () => {
    const composed = { ...ANA, name: 'Jos\u00e9' };
    const decomposed = { ...ANA, id: 'a2', name: 'Jose\u0301' };

    expect(acceptsWorld([GM, composed, decomposed])).toBe(false);
  });
});

describe('scene file', () => {
  it.each([
    { name: 'a token outside', changes: { tokens: [{ ...TOKEN, position: { column: 20, row: 0 } }] } },
    { name: 'a light outside', changes: { lights: [{ ...LIGHT, position: { x: 5, y: 15.5 } }] } },
    { name: 'a wall outside', changes: { walls: [{ ...WALL, to: { x: -1, y: 3 } }] } },
    { name: 'a repeated token', changes: { tokens: [TOKEN, TOKEN] } },
    { name: 'a repeated wall', changes: { walls: [WALL, WALL] } },
    { name: 'a repeated light', changes: { lights: [LIGHT, LIGHT] } },
    { name: 'a square without size', changes: { metersPerSquare: 0 } },
    { name: 'another version', changes: { schemaVersion: 3 } },
  ])('is refused with $name', ({ changes }) => {
    expect(sceneFileSchema.safeParse({ ...EXAMPLE_SCENE, ...changes }).success).toBe(false);
  });

  it('accepts a wall and a light on the edge of the map', () => {
    const walls = [{ ...WALL, from: { x: 0, y: 0 }, to: { x: 20, y: 15 } }];
    const lights = [{ ...LIGHT, position: { x: 20, y: 0 } }];

    expect(sceneFileSchema.safeParse({ ...EXAMPLE_SCENE, walls, lights }).success).toBe(true);
  });
});

describe('sessions file', () => {
  it('requires a real date', () => {
    const session = { tokenHash: 'hash', participantId: 'ana', expiresAt: 'tomorrow' };

    expect(sessionsFileSchema.safeParse({ schemaVersion: 1, sessions: [session] }).success).toBe(false);
  });
});
