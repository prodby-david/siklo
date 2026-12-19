import { ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '@/infrastructure/redis/redis.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns ok status when database and redis are reachable', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    } as unknown as PrismaService;
    const redisService = {
      client: { status: 'ready', ping: jest.fn().mockResolvedValue('PONG') },
    } as unknown as RedisService;

    const controller = new HealthController(prisma, redisService);

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'ok',
      redis: 'ok',
    });
  });

  it('returns degraded redis immediately when redis client is not ready', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    } as unknown as PrismaService;
    const ping = jest.fn();
    const redisService = {
      client: { status: 'reconnecting', ping },
    } as unknown as RedisService;

    const controller = new HealthController(prisma, redisService);

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'ok',
      redis: 'degraded',
    });
    expect(ping).not.toHaveBeenCalled();
  });

  it('returns degraded redis status when database succeeds but redis ping fails', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    } as unknown as PrismaService;
    const redisService = {
      client: {
        status: 'ready',
        ping: jest.fn().mockRejectedValue(new Error('redis down')),
      },
    } as unknown as RedisService;

    const controller = new HealthController(prisma, redisService);

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'ok',
      redis: 'degraded',
    });
  });

  it('throws ServiceUnavailableException when database query fails', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockRejectedValue(new Error('db down')),
    } as unknown as PrismaService;

    const controller = new HealthController(prisma);

    await expect(controller.check()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('caches healthy probe results briefly to avoid repeated DB and Redis probes under burst load', async () => {
    const queryRaw = jest.fn().mockResolvedValue([{ '?column?': 1 }]);
    const ping = jest.fn().mockResolvedValue('PONG');
    const prisma = { $queryRaw: queryRaw } as unknown as PrismaService;
    const redisService = {
      client: { status: 'ready', ping },
    } as unknown as RedisService;

    const controller = new HealthController(prisma, redisService);

    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'ok',
      redis: 'ok',
    });
    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'ok',
      redis: 'ok',
    });
    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(ping).toHaveBeenCalledTimes(1);
  });
});
