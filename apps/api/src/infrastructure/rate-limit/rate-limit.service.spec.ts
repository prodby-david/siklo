import { TooManyRequestsException } from '@/commons/exceptions/too-many-request-exception';
import { RateLimiterRes } from 'rate-limiter-flexible';
import { RedisService } from '../redis/redis.service';
import { RateLimitService } from './rate-limit.service';

describe('RateLimitService', () => {
  let service: RateLimitService;
  let redisClient: {
    status: string;
    on: jest.Mock;
    defineCommand: jest.Mock;
    get: jest.Mock;
  };

  beforeEach(() => {
    redisClient = {
      status: 'ready',
      on: jest.fn(),
      defineCommand: jest.fn(),
      get: jest.fn().mockResolvedValue(null),
    };

    const redisService = {
      client: redisClient,
    } as unknown as RedisService;

    service = new RateLimitService(redisService);
  });

  it('throws TooManyRequestsException when login points are exhausted', async () => {
    const { limiters } = service as unknown as {
      limiters: Record<string, { redis: { get: jest.Mock } }>;
    };
    limiters.login.redis.get = jest.fn().mockResolvedValue({
      consumedPoints: 5,
      msBeforeNext: 12500,
    });
    limiters.loginIp.redis.get = jest.fn().mockResolvedValue(null);
    limiters.loginEmail.redis.get = jest.fn().mockResolvedValue(null);

    await expect(
      service.checkLoginAllowed('1.2.3.4', 'User@example.com'),
    ).rejects.toThrow(TooManyRequestsException);
    expect(limiters.login.redis.get).toHaveBeenCalledWith(
      'ip:1.2.3.4:email:user@example.com',
    );
  });

  it('falls back to in-memory limiter and skips Redis delete when Redis is disconnected', async () => {
    redisClient.status = 'reconnecting';
    const { limiters } = service as unknown as {
      limiters: Record<
        string,
        { redis: { get: jest.Mock; delete: jest.Mock; consume: jest.Mock } }
      >;
    };
    limiters.login.redis.delete = jest.fn();
    limiters.loginIp.redis.delete = jest.fn();
    limiters.loginEmail.redis.delete = jest.fn();

    for (let i = 0; i < 5; i++) {
      await expect(
        service.consumeLoginFailure('1.2.3.4', 'victim@example.com'),
      ).resolves.toBeUndefined();
    }

    await expect(
      service.consumeLoginFailure('1.2.3.4', 'victim@example.com'),
    ).rejects.toThrow(TooManyRequestsException);
    await expect(
      service.checkLoginAllowed('1.2.3.4', 'victim@example.com'),
    ).rejects.toThrow(TooManyRequestsException);

    await expect(
      service.checkLoginAllowed('9.9.9.9', 'victim@example.com'),
    ).resolves.toBeUndefined();

    await expect(
      service.resetLoginAttempts('1.2.3.4', 'victim@example.com'),
    ).resolves.toBeUndefined();
    expect(limiters.login.redis.delete).not.toHaveBeenCalled();
    expect(limiters.loginEmail.redis.delete).not.toHaveBeenCalled();
    await expect(
      service.checkLoginAllowed('1.2.3.4', 'victim@example.com'),
    ).resolves.toBeUndefined();
  });

  it('resets ip+email and email buckets without resetting the monotonic ip cap', async () => {
    const { limiters } = service as unknown as {
      limiters: Record<
        string,
        { redis: { delete: jest.Mock; consume: jest.Mock; get: jest.Mock } }
      >;
    };
    limiters.login.redis.delete = jest.fn().mockResolvedValue(true);
    limiters.loginIp.redis.delete = jest.fn().mockResolvedValue(true);
    limiters.loginEmail.redis.delete = jest.fn().mockResolvedValue(true);

    await service.resetLoginAttempts('1.2.3.4', 'Attacker@example.com');

    expect(limiters.login.redis.delete).toHaveBeenCalledWith(
      'ip:1.2.3.4:email:attacker@example.com',
    );
    expect(limiters.loginEmail.redis.delete).toHaveBeenCalledWith(
      'email:attacker@example.com',
    );
    expect(limiters.loginIp.redis.delete).not.toHaveBeenCalled();

    redisClient.status = 'reconnecting';
    for (let i = 0; i < 20; i++) {
      await service.consumeLoginFailure(
        '5.6.7.8',
        `target-${i % 5}@example.com`,
      );
    }

    await service.resetLoginAttempts('5.6.7.8', 'target-0@example.com');

    await expect(
      service.checkLoginAllowed('5.6.7.8', 'target-0@example.com'),
    ).rejects.toThrow(TooManyRequestsException);
  });

  it('throws TooManyRequestsException when signup, password, AI, or policy limiters reject', async () => {
    const { limiters } = service as unknown as {
      limiters: Record<string, { redis: { consume: jest.Mock } }>;
    };
    const rateRes = new RateLimiterRes(0, 5000);
    limiters.signup.redis.consume = jest.fn().mockRejectedValue(rateRes);
    limiters.passwordChange.redis.consume = jest
      .fn()
      .mockRejectedValue(rateRes);
    limiters.aiChat.redis.consume = jest.fn().mockRejectedValue(rateRes);
    limiters['group-write'].redis.consume = jest
      .fn()
      .mockRejectedValue(rateRes);
    limiters['auth-signout'].redis.consume = jest
      .fn()
      .mockRejectedValue(rateRes);

    await expect(service.consumeSignupAttempt('1.2.3.4')).rejects.toThrow(
      TooManyRequestsException,
    );
    await expect(
      service.consumePasswordChangeAttempt('user-1'),
    ).rejects.toThrow(TooManyRequestsException);
    await expect(service.consumeAiChatAttempt('user-1')).rejects.toThrow(
      TooManyRequestsException,
    );
    await expect(
      service.consumePolicy('group-write', 'user-1'),
    ).rejects.toThrow(TooManyRequestsException);
    await expect(
      service.consumePolicy('auth-signout', '1.2.3.4'),
    ).rejects.toThrow(TooManyRequestsException);
  });
});
