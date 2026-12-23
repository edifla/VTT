import type { CurrentParticipant, EntryResponse } from '@vtt/shared';

export type SessionState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'setup' }
  | { status: 'entry'; participants: EntryResponse['participants']; notice?: string }
  | { status: 'entered'; participant: CurrentParticipant };
