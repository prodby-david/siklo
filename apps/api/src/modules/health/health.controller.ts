import {
  Controller,
  Get,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '@/infrastructure/redis/redis.service';

interface CachedHealthPayload {
  status: 'ok';
  database: 'ok';
  redis?: 'ok' | 'degraded';
}

@Controller('health')
export class HealthController {
  private static readonly CACHE_TTL_MS = 3_000;
  private cachedHealth?: {
    payload: CachedHealthPayload;
    expiresAt: number;
  };

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly redisService?: RedisService,
  ) {}

  @Get()
  async check() {
    const now = Date.now();
    if (this.cachedHealth && now < this.cachedHealth.expiresAt) {
      return this.cachedHealth.payload;
    }

    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException('Database unavailable');
    }

    if (!this.redisService) {
      const payload: CachedHealthPayload = { status: 'ok', database: 'ok' };
      this.cachedHealth = {
        payload,
        expiresAt: Date.now() + HealthController.CACHE_TTL_MS,
      };
      return payload;
    }

    if (
      this.redisService.client.status &&
      this.redisService.client.status !== 'ready'
    ) {
      const payload: CachedHealthPayload = {
        status: 'ok',
        database: 'ok',
        redis: 'degraded',
      };
      this.cachedHealth = {
        payload,
        expiresAt: Date.now() + HealthController.CACHE_TTL_MS,
      };
      return payload;
    }

    let redis: 'ok' | 'degraded' = 'ok';
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        this.redisService.client.ping(),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(
            () => reject(new Error('Redis ping timeout')),
            1000,
          );
        }),
      ]);
    } catch {
      redis = 'degraded';
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    }

    const payload: CachedHealthPayload = {
      status: 'ok',
      database: 'ok',
      redis,
    };
    this.cachedHealth = {
      payload,
      expiresAt: Date.now() + HealthController.CACHE_TTL_MS,
    };
    return payload;
  }
}
