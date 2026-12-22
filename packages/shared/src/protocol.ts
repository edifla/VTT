import type { ErrorCode } from './types/ErrorCode.js';

export const TABLE_PATH = '/api/table';
export const LARGEST_MESSAGE_BYTES = 16_384;

export const CLOSE_CODES = {
  serverStopping: 1001,
  sessionInvalid: 4401,
  originNotAllowed: 4403,
} as const;

export const ERROR_STATUS: Record<ErrorCode, number> = {
  INVALID_INPUT: 400,
  INVALID_CREDENTIALS: 401,
  NOT_AUTHENTICATED: 401,
  FORBIDDEN: 403,
  SETUP_NOT_ALLOWED: 403,
  PLAYER_NOT_FOUND: 404,
  NAME_TAKEN: 409,
  PLAYER_IN_USE: 409,
  TOO_MANY_ATTEMPTS: 429,
};
