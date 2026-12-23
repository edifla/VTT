import type { FailureCode } from '../types/FailureCode';

export class ServerError extends Error {
  readonly code: FailureCode;
  readonly retryAfterSeconds: number;

  constructor(code: FailureCode, retryAfterSeconds = 0) {
    super(code);
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function isSessionOver(error: unknown): boolean {
  return error instanceof ServerError && (error.code === 'NOT_AUTHENTICATED' || error.code === 'FORBIDDEN');
}
