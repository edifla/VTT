import { ERROR_STATUS } from '@vtt/shared';
import type { ErrorResponse } from '@vtt/shared';
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { logger } from '../config/logger.js';
import { RequestError } from '../services/RequestError.js';

const BAD_REQUEST = 400;
const INTERNAL_ERROR = 500;

function isClientMistake({ statusCode }: FastifyError): boolean {
  return statusCode !== undefined && statusCode >= BAD_REQUEST && statusCode < INTERNAL_ERROR;
}

function toResponse(error: FastifyError | RequestError): ErrorResponse | null {
  if (error instanceof RequestError) return error.response;
  return isClientMistake(error) ? { code: 'INVALID_INPUT' } : null;
}

export function handleError(
  error: FastifyError | RequestError,
  request: FastifyRequest,
  reply: FastifyReply,
): FastifyReply {
  const response = toResponse(error);
  if (response) return reply.status(ERROR_STATUS[response.code]).send(response);
  logger.error(`${request.method} ${request.routeOptions.url ?? ''} failed`, error);
  return reply.status(INTERNAL_ERROR).send();
}
