import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '@/generated/prisma/client';
import {
  buildErrorResponse,
  resolveRequestId,
} from '../utils/buildErrorResponse';

function extractUniqueTargets(
  meta: Record<string, unknown> | undefined,
): string[] {
  if (!meta) {
    return [];
  }

  if (Array.isArray(meta.target)) {
    return meta.target.map((item) => String(item));
  }

  if (typeof meta.target === 'string') {
    return [meta.target];
  }

  const driverError = meta.driverAdapterError as
    { cause?: { constraint?: { fields?: unknown[] } } } | undefined;
  const adapterFields = driverError?.cause?.constraint?.fields;

  if (Array.isArray(adapterFields)) {
    return adapterFields.map((item) => String(item));
  }

  return [];
}

function getUniqueConflictMessage(
  meta: Record<string, unknown> | undefined,
): string {
  const targets = extractUniqueTargets(meta);

  if (targets.length === 0) {
    return 'A record with the provided unique value already exists.';
  }

  if (targets.includes('email')) {
    return 'Email is already used.';
  }

  if (targets.includes('contactNumber')) {
    return 'Contact number is already in use.';
  }

  return `A record with this ${targets.join(', ')} already exists.`;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    if (response.headersSent) {
      return;
    }

    const requestId = resolveRequestId(request);

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] | undefined;
    let retryAfterSeconds: number | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (exceptionResponse && typeof exceptionResponse === 'object') {
        const body = exceptionResponse as {
          message?: string | string[];
          retryAfterSeconds?: unknown;
        };
        message = body.message;

        if (typeof body.retryAfterSeconds === 'number') {
          retryAfterSeconds = body.retryAfterSeconds;
        }
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        message = getUniqueConflictMessage(exception.meta);
      } else if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        message = 'Requested record was not found';
      }
    } else if (exception && typeof exception === 'object') {
      const candidate = exception as {
        status?: unknown;
        statusCode?: unknown;
        expose?: unknown;
        message?: unknown;
      };
      const rawStatus =
        typeof candidate.statusCode === 'number'
          ? candidate.statusCode
          : typeof candidate.status === 'number'
            ? candidate.status
            : undefined;

      if (
        rawStatus !== undefined &&
        rawStatus >= 400 &&
        rawStatus < 500 &&
        candidate.expose === true
      ) {
        status = rawStatus;
        message =
          typeof candidate.message === 'string'
            ? candidate.message
            : 'Request failed';
      }
    }

    if (
      status === HttpStatus.TOO_MANY_REQUESTS &&
      typeof retryAfterSeconds === 'number'
    ) {
      response.setHeader('Retry-After', String(retryAfterSeconds));
    }

    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `Unhandled request failure ${requestId} on ${request.method} ${request.path}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json(
      buildErrorResponse({
        status,
        message: message || 'Request failed',
        path: request.path,
        requestId,
        retryAfterSeconds,
      }),
    );
  }
}
