import type { ErrorCode } from '@vtt/shared';

export type FailureCode = ErrorCode | 'SERVER_UNREACHABLE' | 'UNEXPECTED';
