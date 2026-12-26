import type { RejectionReason } from '@vtt/shared';

export type CommandResult = 'ACCEPTED' | 'DISCONNECTED' | 'INTERRUPTED' | RejectionReason;
