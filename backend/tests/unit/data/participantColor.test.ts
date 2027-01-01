import type { ParticipantColor } from '@vtt/shared';
import { describe, expect, it } from 'vitest';
import { chooseColor } from '../../../src/data/participantColor.js';

const PLAYER_ORDER: ParticipantColor[] = ['coral', 'blue', 'green', 'violet', 'pink', 'teal', 'silver'];

function withColors(colors: ParticipantColor[]): { color: ParticipantColor }[] {
  return colors.map((color) => ({ color }));
}

describe('chooseColor', () => {
  it('always gives amber to the GM', () => {
    expect(chooseColor('gm', withColors(['amber', 'coral']))).toBe('amber');
  });

  it.each([
    { name: 'the first color to the first player', used: ['amber'], expected: 'coral' },
    { name: 'the next free color', used: ['amber', 'coral', 'blue'], expected: 'green' },
    { name: 'the color of a player who was removed', used: ['amber', 'coral', 'green'], expected: 'blue' },
    { name: 'the first color again after all were used once', used: ['amber', ...PLAYER_ORDER], expected: 'coral' },
    { name: 'the least used color', used: ['amber', ...PLAYER_ORDER, 'coral', 'blue', 'violet'], expected: 'green' },
  ] as { name: string; used: ParticipantColor[]; expected: ParticipantColor }[])('gives $name', ({ used, expected }) => {
    expect(chooseColor('player', withColors(used))).toBe(expected);
  });
});
