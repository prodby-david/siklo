import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { TooManyRequestsException } from '../exceptions/too-many-request-exception';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  function createHost(overrides?: {
    headersSent?: boolean;
    requestId?: string;
    path?: string;
    url?: string;
  }) {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const setHeader = jest.fn();

    const response = {
      headersSent: overrides?.headersSent ?? false,
      status,
      setHeader,
    };

    const request = {
      method: 'POST',
      path: overrides?.path ?? '/auth/signin',
      url: overrides?.url ?? '/auth/signin?secret=123',
      headers: overrides?.requestId
        ? { 'x-request-id': overrides.requestId }
        : {},
    };

    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => request,
      }),
    } as unknown as ArgumentsHost;

    return { host, response, status, json, setHeader };
  }

  it('returns early when headers were already sent', () => {
    const { host, status } = createHost({ headersSent: true });

    filter.catch(new Error('stream error'), host);

    expect(status).not.toHaveBeenCalled();
  });

  it('preserves retryAfterSeconds and sets Retry-After header on 429', () => {
    const { host, status, json, setHeader } = createHost({
      requestId: 'valid_req-1',
    });

    filter.catch(new TooManyRequestsException(30, 'Slow down'), host);

    expect(setHeader).toHaveBeenCalledWith('Retry-After', '30');
    expect(status).toHaveBeenCalledWith(HttpStatus.TOO_MANY_REQUESTS);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 429,
        code: 'REQUEST_ERROR',
        message: 'Slow down',
        retryAfterSeconds: 30,
        path: '/auth/signin',
        requestId: 'valid_req-1',
      }),
    );
  });

  it('replaces invalid x-request-id with a generated UUID', () => {
    const { host, json } = createHost({ requestId: 'bad\nrequest\rid' });

    filter.catch(new HttpException('Bad input', HttpStatus.BAD_REQUEST), host);

    const payload = json.mock.calls[0][0] as { requestId: string };
    expect(payload.requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('maps Prisma P2002 to 409 Conflict with field message', () => {
    const { host, status, json } = createHost();
    const error = new Prisma.PrismaClientKnownRequestError('Unique conflict', {
      code: 'P2002',
      clientVersion: '7.8.0',
      meta: { target: ['email'] },
    });

    filter.catch(error, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 409,
        code: 'REQUEST_ERROR',
        message: 'Email is already used.',
      }),
    );
  });

  it('maps Prisma P2025 to 404 Not Found', () => {
    const { host, status, json } = createHost();
    const error = new Prisma.PrismaClientKnownRequestError('Record missing', {
      code: 'P2025',
      clientVersion: '7.8.0',
    });

    filter.catch(error, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        code: 'REQUEST_ERROR',
        message: 'Requested record was not found',
      }),
    );
  });

  it('preserves exposed 4xx Express body-parser errors such as 413 PayloadTooLargeError', () => {
    const { host, status, json } = createHost();
    const payloadError = Object.assign(new Error('request entity too large'), {
      status: 413,
      statusCode: 413,
      expose: true,
    });

    filter.catch(payloadError, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.PAYLOAD_TOO_LARGE);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 413,
        code: 'REQUEST_ERROR',
        message: 'request entity too large',
      }),
    );
  });
});
