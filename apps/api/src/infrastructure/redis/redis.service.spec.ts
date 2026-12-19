import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { RedisService } from './redis.service';

jest.mock('ioredis', () => ({
  Redis: jest.fn(),
}));

describe('RedisService', () => {
  const ping = jest.fn();
  const quit = jest.fn();
  const disconnect = jest.fn();
  const on = jest.fn();
  const getOrThrow = jest.fn().mockReturnValue('redis://localhost:6379');
  const configService = { getOrThrow } as unknown as ConfigService;

  beforeEach(() => {
    jest.clearAllMocks();
    ping.mockResolvedValue('PONG');
    quit.mockResolvedValue('OK');
    (Redis as unknown as jest.Mock).mockImplementation(() => ({
      ping,
      quit,
      disconnect,
      on,
    }));
  });

  it('configures ioredis with fail-fast offline queue disabled and error listener', () => {
    const service = new RedisService(configService);

    expect(getOrThrow).toHaveBeenCalledWith('REDIS_URL');
    expect(Redis).toHaveBeenCalledWith('redis://localhost:6379', {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      connectTimeout: 3000,
    });
    expect(on).toHaveBeenCalledWith('error', expect.any(Function));
    expect(service.client).toBeDefined();
  });

  it('handles ping failure gracefully on module init', async () => {
    ping.mockRejectedValueOnce(new Error('ECONNREFUSED'));
    const service = new RedisService(configService);

    await expect(service.onModuleInit()).resolves.toBeUndefined();
    expect(ping).toHaveBeenCalledTimes(1);
  });

  it('calls quit on module destroy and falls back to disconnect if quit rejects', async () => {
    const service = new RedisService(configService);

    await service.onModuleDestroy();
    expect(quit).toHaveBeenCalledTimes(1);
    expect(disconnect).not.toHaveBeenCalled();

    quit.mockRejectedValueOnce(new Error('Connection closed'));
    await service.onModuleDestroy();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
