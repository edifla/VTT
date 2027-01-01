import { z } from 'zod';

export const GM_COLOR = 'amber';
export const PLAYER_COLORS = ['coral', 'blue', 'green', 'violet', 'pink', 'teal', 'silver'] as const;

export const participantColorSchema = z.enum([GM_COLOR, ...PLAYER_COLORS]);

export type ParticipantColor = z.infer<typeof participantColorSchema>;
