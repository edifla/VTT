import type { Player } from '@vtt/shared';

export type PlayersState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; players: Player[] };
