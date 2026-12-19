import { HttpStatus } from '@nestjs/common';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';

const REQUEST_ID_REGEX = /^[A-Za-z0-9_-]{1,64}$/;

export function resolveRequestId(request: Pick<Request, 'headers'>): string {
  const rawRequestId = request.headers['x-request-id'];
  const headerRequestId = Array.isArray(rawRequestId)
    ? rawRequestId[0]
    : rawRequestId;

  return typeof headerRequestId === 'string' &&
    REQUEST_ID_REGEX.test(headerRequestId)
    ? headerRequestId
    : randomUUID();
}

export function buildErrorResponse(params: {
  status: number;
  message: string | string[];
  path: string;
  requestId: string;
  retryAfterSeconds?: number;
}) {
  const { status, message, path, requestId, retryAfterSeconds } = params;

  return {
    statusCode: status,
    code:
      status === HttpStatus.INTERNAL_SERVER_ERROR
        ? 'INTERNAL_ERROR'
        : 'REQUEST_ERROR',
    message:
      status === HttpStatus.INTERNAL_SERVER_ERROR
        ? 'An unexpected error occurred'
        : message,
    ...(status === HttpStatus.TOO_MANY_REQUESTS &&
    typeof retryAfterSeconds === 'number'
      ? { retryAfterSeconds }
      : {}),
    path,
    timestamp: new Date().toISOString(),
    requestId,
  };
}
