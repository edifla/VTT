import type { ErrorResponse } from '@vtt/shared';

export class RequestError extends Error {
  readonly response: ErrorResponse;

  constructor(response: ErrorResponse) {
    super(response.code);
    this.response = response;
  }
}
