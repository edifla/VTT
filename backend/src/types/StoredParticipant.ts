import type { Role } from '@vtt/shared';

export type StoredParticipant = {
  id: string;
  name: string;
  role: Role;
  passwordHash: string | null;
};
