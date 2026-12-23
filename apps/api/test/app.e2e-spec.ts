jest.mock('cookie', () => ({
  parseCookie: jest.fn(() => ({})),
}));

jest.mock('ai', () => ({
  tool: jest.fn((definition: unknown) => definition),
  generateText: jest.fn(),
  convertToModelMessages: jest.fn(),
  isStepCount: jest.fn(),
}));

jest.mock('@ai-sdk/google', () => ({
  google: jest.fn(),
}));

jest.mock('ollama-ai-provider-v2', () => ({
  createOllama: jest.fn(() => jest.fn()),
}));

import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { TooManyRequestsException } from '@/commons/exceptions/too-many-request-exception';
import { PrismaService } from '@/database/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import { RedisService } from '@/infrastructure/redis/redis.service';
import { TokenService } from '@/modules/token/token.service';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/main';

process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??= 'postgresql://localhost:5432/siklo_test';
process.env.DIRECT_URL ??= 'postgresql://localhost:5432/siklo_test';
process.env.JWT_ACCESS_TOKEN ??= 'test-jwt-secret-with-at-least-32-chars';
process.env.FRONTEND_URL ??= 'http://localhost:3000/';
process.env.REDIS_URL ??= 'redis://127.0.0.1:6379';

describe('App Integration (e2e)', () => {
  let app: NestExpressApplication;
  let frontendOrigin: string;
  let rateLimitService: RateLimitService;
  let tokenService: TokenService;

  const prismaMock = {
    $connect: jest.fn().mockResolvedValue(undefined),
    $disconnect: jest.fn().mockResolvedValue(undefined),
    $queryRaw: jest.fn(),
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const redisMock = {
    client: {
      status: 'ready',
      ping: jest.fn(),
      quit: jest.fn().mockResolvedValue('OK'),
      disconnect: jest.fn(),
      on: jest.fn(),
      defineCommand: jest.fn(),
      eval: jest.fn().mockRejectedValue(new Error('Redis offline')),
      evalsha: jest.fn().mockRejectedValue(new Error('Redis offline')),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    prismaMock.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    redisMock.client.ping.mockResolvedValue('PONG');
    prismaMock.user.updateMany.mockResolvedValue({ count: 1 });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideProvider(RedisService)
      .useValue(redisMock)
      .compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>({
      bodyParser: false,
    });
    configureApp(app);
    await app.init();

    const configService = app.get(ConfigService);
    frontendOrigin = new URL(configService.getOrThrow<string>('FRONTEND_URL'))
      .origin;
    rateLimitService = app.get(RateLimitService);
    tokenService = app.get(TokenService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health returns ok status and security headers', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);

    expect(res.body).toEqual({
      status: 'ok',
      database: 'ok',
      redis: 'ok',
    });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('GET /health returns 503 when database check fails', async () => {
    prismaMock.$queryRaw.mockRejectedValueOnce(new Error('DB unreachable'));

    const res = await request(app.getHttpServer()).get('/health').expect(503);

    expect(res.body.statusCode).toBe(503);
    expect(res.body.path).toBe('/health');
  });

  it('blocks cross-site unsafe requests on auth endpoints (Login CSRF)', async () => {
    await request(app.getHttpServer())
      .post('/auth/signin')
      .set('Origin', 'https://evil.example')
      .send({ email: 'user@example.com', password: 'password123' })
      .expect(403);
  });

  it('blocks cookie-authenticated POST without matching Origin', async () => {
    await request(app.getHttpServer())
      .post('/auth/signout')
      .set('Cookie', ['access_token=some-token'])
      .expect(403);
  });

  it('revokes session version on same-origin POST /auth/signout', async () => {
    const { accessToken } = await tokenService.generateAccessToken('user-1', 2);

    const res = await request(app.getHttpServer())
      .post('/auth/signout')
      .set('Origin', `${frontendOrigin}/`)
      .set('Cookie', [`access_token=${accessToken}`])
      .expect(201);

    expect(res.body).toEqual({ message: 'Logout successful' });
    expect(prismaMock.user.updateMany).toHaveBeenCalledWith({
      where: { id: 'user-1', sessionVersion: 2 },
      data: { sessionVersion: { increment: 1 } },
    });
  });

  it('sanitizes x-request-id and strips query string from error path', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/signin?token=secret')
      .send({ email: 'not-an-email', password: '' })
      .set('x-request-id', 'invalid request id!')
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(res.body.code).toBe('REQUEST_ERROR');
    expect(res.body.path).toBe('/auth/signin');
    expect(res.body.requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('preserves retryAfterSeconds and emits Retry-After header on 429', async () => {
    jest
      .spyOn(rateLimitService, 'checkLoginAllowed')
      .mockRejectedValueOnce(
        new TooManyRequestsException(42, 'Too many attempts'),
      );

    const res = await request(app.getHttpServer())
      .post('/auth/signin')
      .send({ email: 'user@example.com', password: 'password123' })
      .expect(429);

    expect(res.headers['retry-after']).toBe('42');
    expect(res.body.retryAfterSeconds).toBe(42);
  });

  it('maps Prisma P2002 contactNumber conflict to 409', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    const p2002Error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      {
        code: 'P2002',
        clientVersion: '7.8.0',
        meta: { target: ['contactNumber'] },
      },
    );
    prismaMock.user.create.mockRejectedValueOnce(p2002Error);

    const res = await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        contactNumber: '09123456789',
        acceptedPolicies: true,
      })
      .expect(409);

    expect(res.body.statusCode).toBe(409);
    expect(res.body.message).toBe('Contact number is already in use.');
  });

  it('rejects POST /users without acceptedPolicies set to true', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        contactNumber: '09123456789',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        contactNumber: '09123456789',
        acceptedPolicies: false,
      })
      .expect(400);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('enforces uniform 100kb JSON limit across routes and validates S3 keys and presign requests', async () => {
    const oversizedPayload = 'a'.repeat(150 * 1024);
    const { accessToken } = await tokenService.generateAccessToken('user-1', 1);

    await request(app.getHttpServer())
      .post('/auth/signin')
      .send({ email: 'user@example.com', password: oversizedPayload })
      .expect(413);

    await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        contactNumber: '09123456789',
        avatarUrl: oversizedPayload,
      })
      .expect(413);

    await request(app.getHttpServer())
      .patch('/users/me/profile')
      .set('Origin', frontendOrigin)
      .set('Cookie', [`access_token=${accessToken}`])
      .send({
        name: 'Test User',
        email: 'test@example.com',
        contactNumber: '09123456789',
        avatarUrl: oversizedPayload,
      })
      .expect(413);

    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'test@example.com',
      password: 'hashed-password',
      avatarUrl: null,
      sessionVersion: 1,
    });

    await request(app.getHttpServer())
      .patch('/users/me/profile')
      .set('Origin', frontendOrigin)
      .set('Cookie', [`access_token=${accessToken}`])
      .send({
        name: 'Test User',
        email: 'test@example.com',
        contactNumber: '09123456789',
        avatarUrl: 'data:image/png;base64,PHN2Zz4=',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/uploads/presign')
      .set('Origin', frontendOrigin)
      .send({
        category: 'avatar',
        contentType: 'image/jpeg',
        contentLength: 1024,
      })
      .expect(401);

    await request(app.getHttpServer())
      .post('/uploads/presign')
      .set('Origin', frontendOrigin)
      .set('Cookie', [`access_token=${accessToken}`])
      .send({
        category: 'avatar',
        contentType: 'image/svg+xml',
        contentLength: 1024,
      })
      .expect(400);
  });
});
