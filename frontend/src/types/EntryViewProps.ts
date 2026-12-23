import type { LoginRequest } from '@vtt/shared';
import type { EntryParticipant } from './EntryParticipant';

export type EntryViewProps = {
  participants: EntryParticipant[];
  notice: string | null;
  onEnter: (login: LoginRequest) => Promise<void>;
  onRefresh: () => Promise<void>;
};
