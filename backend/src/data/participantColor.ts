import { GM_COLOR, PLAYER_COLORS } from '@vtt/shared';
import type { ParticipantColor, Role } from '@vtt/shared';
import type { ColoredParticipant } from '../types/ColoredParticipant.js';

function countUses(color: ParticipantColor, others: readonly ColoredParticipant[]): number {
  return others.filter((other) => other.color === color).length;
}

export function chooseColor(role: Role, others: readonly ColoredParticipant[]): ParticipantColor {
  if (role === 'gm') return GM_COLOR;
  return PLAYER_COLORS.reduce<ParticipantColor>(
    (chosen, color) => (countUses(color, others) < countUses(chosen, others) ? color : chosen),
    PLAYER_COLORS[0],
  );
}
