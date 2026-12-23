import type { CurrentParticipant } from '@vtt/shared';

export type Login = {
  token: string;
  participant: CurrentParticipant;
};
