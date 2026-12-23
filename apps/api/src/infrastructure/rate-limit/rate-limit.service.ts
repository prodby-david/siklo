import { TooManyRequestsException } from '@/commons/exceptions/too-many-request-exception';
import { Injectable, Logger } from '@nestjs/common';
import {
  RateLimiterMemory,
  RateLimiterRedis,
  RateLimiterRes,
} from 'rate-limiter-flexible';
import { RedisService } from '../redis/redis.service';

export type RateLimitPolicyName =
  | 'auth-signout'
  | 'group-write'
  | 'invite-write'
  | 'notification-write'
  | 'payment-write'
  | 'profile-write'
  | 'upload-write';

interface LimiterSpec {
  keyPrefix: string;
  points: number;
  duration: number;
}

const RATE_LIMIT_CONFIG = {
  login: { keyPrefix: 'rl:auth:login', points: 5, duration: 15 * 60 },
  loginIp: { keyPrefix: 'rl:auth:login-ip', points: 20, duration: 15 * 60 },
  loginEmail: {
    keyPrefix: 'rl:auth:login-email',
    points: 20,
    duration: 15 * 60,
  },
  signup: { keyPrefix: 'rl:users:signup', points: 5, duration: 60 * 60 },
  passwordChange: {
    keyPrefix: 'rl:users:password',
    points: 5,
    duration: 15 * 60,
  },
  aiChat: { keyPrefix: 'rl:ai:chat', points: 20, duration: 15 * 60 },
  'auth-signout': {
    keyPrefix: 'rl:auth:signout',
    points: 10,
    duration: 15 * 60,
  },
  'group-write': {
    keyPrefix: 'rl:groups:write',
    points: 20,
    duration: 15 * 60,
  },
  'invite-write': {
    keyPrefix: 'rl:invites:create',
    points: 20,
    duration: 15 * 60,
  },
  'notification-write': {
    keyPrefix: 'rl:notifications:write',
    points: 60,
    duration: 15 * 60,
  },
  'payment-write': {
    keyPrefix: 'rl:payments:write',
    points: 30,
    duration: 15 * 60,
  },
  'profile-write': {
    keyPrefix: 'rl:users:profile',
    points: 10,
    duration: 15 * 60,
  },
  'upload-write': {
    keyPrefix: 'rl:uploads:write',
    points: 30,
    duration: 15 * 60,
  },
} as const satisfies Record<string, LimiterSpec>;

interface LimiterPair {
  redis: RateLimiterRedis;
  memory: RateLimiterMemory;
}

type RateLimitKey = keyof typeof RATE_LIMIT_CONFIG;

@Injectable()
export class RateLimitService {
  private readonly logger = new Logger(RateLimitService.name);
  private readonly limiters: Record<RateLimitKey, LimiterPair>;

  constructor(private readonly redisService: RedisService) {
    const entries = (
      Object.entries(RATE_LIMIT_CONFIG) as Array<[RateLimitKey, LimiterSpec]>
    ).map(([key, spec]) => [key, this.createLimiterPair(spec)] as const);

    this.limiters = Object.fromEntries(entries) as Record<
      RateLimitKey,
      LimiterPair
    >;
  }

  private createLimiterPair(spec: LimiterSpec): LimiterPair {
    const memory = new RateLimiterMemory({
      keyPrefix: spec.keyPrefix,
      points: spec.points,
      duration: spec.duration,
    });
    const redis = new RateLimiterRedis({
      storeClient: this.redisService.client,
      keyPrefix: spec.keyPrefix,
      points: spec.points,
      duration: spec.duration,
      rejectIfRedisNotReady: true,
    });
    return { redis, memory };
  }

  private isRateLimitExceededError(error: unknown): error is RateLimiterRes {
    return (
      error instanceof RateLimiterRes ||
      (typeof error === 'object' &&
        error !== null &&
        'msBeforeNext' in error &&
        !(error instanceof Error))
    );
  }

  private computeRetryAfterSeconds(msBeforeNext: number | undefined): number {
    return Math.max(1, Math.ceil((msBeforeNext ?? 1000) / 1000));
  }

  private async consumeWithFallback(
    pair: LimiterPair,
    key: string,
    message: string,
  ): Promise<void> {
    try {
      await pair.redis.consume(key);
    } catch (error) {
      if (this.isRateLimitExceededError(error)) {
        throw new TooManyRequestsException(
          this.computeRetryAfterSeconds(error.msBeforeNext),
          message,
        );
      }

      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Redis rate limiter unavailable for key ${key}, using in-memory fallback: ${errorMessage}`,
      );

      try {
        await pair.memory.consume(key);
      } catch (fallbackError) {
        if (this.isRateLimitExceededError(fallbackError)) {
          throw new TooManyRequestsException(
            this.computeRetryAfterSeconds(fallbackError.msBeforeNext),
            message,
          );
        }
        throw fallbackError;
      }
    }
  }

  private buildLoginKeys(ip: string, email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    return {
      ipEmailKey: `ip:${ip}:email:${normalizedEmail}`,
      ipKey: `ip:${ip}`,
      emailKey: `email:${normalizedEmail}`,
    };
  }

  private async checkBucketAllowed(
    pair: LimiterPair,
    points: number,
    key: string,
  ): Promise<void> {
    try {
      const result = await pair.redis.get(key);

      if (result && result.consumedPoints >= points) {
        throw new TooManyRequestsException(
          this.computeRetryAfterSeconds(result.msBeforeNext),
          'Too many failed login attempts. Please try again later.',
        );
      }
    } catch (error) {
      if (error instanceof TooManyRequestsException) {
        throw error;
      }

      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Redis login rate limit check failed for ${key}, checking in-memory fallback: ${errorMessage}`,
      );

      const fallbackResult = await pair.memory.get(key);
      if (fallbackResult && fallbackResult.consumedPoints >= points) {
        throw new TooManyRequestsException(
          this.computeRetryAfterSeconds(fallbackResult.msBeforeNext),
          'Too many failed login attempts. Please try again later.',
        );
      }
    }
  }

  private async deleteBucket(pair: LimiterPair, key: string): Promise<void> {
    if (this.redisService.client.status === 'ready') {
      try {
        await pair.redis.delete(key);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        this.logger.warn(
          `Failed to reset login attempts for ${key}: ${errorMessage}`,
        );
      }
    } else {
      this.logger.warn(
        `Skipping Redis login rate limit reset for ${key} while Redis status is ${this.redisService.client.status ?? 'unknown'}`,
      );
    }

    await pair.memory.delete(key);
  }

  async checkLoginAllowed(ip: string, email: string): Promise<void> {
    const { ipEmailKey, ipKey, emailKey } = this.buildLoginKeys(ip, email);

    await Promise.all([
      this.checkBucketAllowed(
        this.limiters.login,
        RATE_LIMIT_CONFIG.login.points,
        ipEmailKey,
      ),
      this.checkBucketAllowed(
        this.limiters.loginIp,
        RATE_LIMIT_CONFIG.loginIp.points,
        ipKey,
      ),
      this.checkBucketAllowed(
        this.limiters.loginEmail,
        RATE_LIMIT_CONFIG.loginEmail.points,
        emailKey,
      ),
    ]);
  }

  async consumeLoginFailure(ip: string, email: string): Promise<void> {
    const { ipEmailKey, ipKey, emailKey } = this.buildLoginKeys(ip, email);
    const message = 'Too many login attempts. Please try again later.';

    const results = await Promise.allSettled([
      this.consumeWithFallback(this.limiters.login, ipEmailKey, message),
      this.consumeWithFallback(this.limiters.loginIp, ipKey, message),
      this.consumeWithFallback(this.limiters.loginEmail, emailKey, message),
    ]);

    const failures = results.filter(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    );
    if (failures.length > 0) {
      const rateLimitError = failures.find(
        (failure) => failure.reason instanceof TooManyRequestsException,
      );
      throw (rateLimitError ?? failures[0]).reason;
    }
  }

  async resetLoginAttempts(ip: string, email: string): Promise<void> {
    const { ipEmailKey, emailKey } = this.buildLoginKeys(ip, email);

    await Promise.all([
      this.deleteBucket(this.limiters.login, ipEmailKey),
      this.deleteBucket(this.limiters.loginEmail, emailKey),
    ]);
  }

  async consumeSignupAttempt(ip: string): Promise<void> {
    await this.consumeWithFallback(
      this.limiters.signup,
      ip,
      'Too many signup attempts. Please try again later.',
    );
  }

  async consumePasswordChangeAttempt(userId: string): Promise<void> {
    await this.consumeWithFallback(
      this.limiters.passwordChange,
      userId,
      'Too many password change attempts. Please try again later.',
    );
  }

  async consumeAiChatAttempt(userId: string): Promise<void> {
    await this.consumeWithFallback(
      this.limiters.aiChat,
      userId,
      'Too many AI chat requests. Please wait before trying again.',
    );
  }

  async consumePolicy(policy: RateLimitPolicyName, key: string): Promise<void> {
    await this.consumeWithFallback(
      this.limiters[policy],
      key,
      'Too many requests. Please try again later.',
    );
  }
}
