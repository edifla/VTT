import type { ParticipantColor, Role } from '@vtt/shared';

export type StoredParticipant = {
  id: string;
  name: string;
  role: Role;
  color: ParticipantColor;
  passwordHash: string | null;
};
