import { describe, expect, it } from 'vitest';
import { parseServerMessage } from '../../src/index.js';
import { GM_TOKEN, PLAYER_TOKEN, SCENE, SERVER_MESSAGES, TORCH, WALL } from '../support/examples.js';

function createView(changes: object) {
  return { type: 'view.updated', revision: 1, tokens: [PLAYER_TOKEN], lights: [TORCH], ...changes };
}

function createScene(changes: object) {
  return { type: 'scene.loaded', scene: { ...SCENE, ...changes } };
}

describe('parseServerMessage', () => {
  it.each(SERVER_MESSAGES)('accepts $type', (message) => {
    expect(parseServerMessage(JSON.stringify(message))).toEqual(message);
  });

  it.each([
    { name: 'a negative revision', content: createView({ revision: -1 }) },
    { name: 'tokens of a player mixed with tokens of the GM', content: createView({ tokens: [PLAYER_TOKEN, GM_TOKEN] }) },
    { name: 'dim light shorter than bright light', content: createView({ lights: [{ ...TORCH, dimRadius: 3 }] }) },
    { name: 'a negative light', content: createView({ lights: [{ ...TORCH, brightRadius: -1 }] }) },
    { name: 'a wall without length', content: createScene({ walls: [{ ...WALL, to: WALL.from }] }) },
    { name: 'a map without columns', content: createScene({ columns: 0 }) },
    { name: 'squares without size', content: createScene({ metersPerSquare: 0 }) },
    { name: 'a map above 200 rows', content: createScene({ rows: 201 }) },
    { name: 'an unknown reason', content: { type: 'command.rejected', commandId: 'c1', reason: 'HIDDEN' } },
  ])('rejects $name', ({ content }) => {
    expect(parseServerMessage(JSON.stringify(content))).toBeNull();
  });

  it.each([
    'https://example.com/map.webp',
    '//example.com/map.webp',
    'javascript:alert(1)',
    '/images/../secret.json',
    '/images/%2e%2e/secret.json',
    '/.env',
    'map.webp',
  ])('rejects %s as an image', (backgroundUrl) => {
    expect(parseServerMessage(JSON.stringify(createScene({ backgroundUrl })))).toBeNull();
  });

  it('rejects text that is not JSON', () => {
    expect(parseServerMessage('{')).toBeNull();
  });
});
