import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RateLimitGuard } from './rate-limit.guard';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';

describe('RateLimitGuard', () => {
  let reflector: { getAllAndOverride: jest.Mock };
  let rateLimitService: { consumePolicy: jest.Mock };
  let guard: RateLimitGuard;

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    rateLimitService = {
      consumePolicy: jest.fn().mockResolvedValue(undefined),
    };
    guard = new RateLimitGuard(
      reflector as unknown as Reflector,
      rateLimitService as unknown as RateLimitService,
    );
  });

  function createContext(request: { user?: { sub?: string }; ip?: string }) {
    return {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
  }

  it('allows requests when no rate limit policy metadata is attached', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    const allowed = await guard.canActivate(createContext({ ip: '1.2.3.4' }));

    expect(allowed).toBe(true);
    expect(rateLimitService.consumePolicy).not.toHaveBeenCalled();
  });

  it('consumes policy using authenticated user.sub when present', async () => {
    reflector.getAllAndOverride.mockReturnValue('group-write');

    const allowed = await guard.canActivate(
      createContext({ user: { sub: 'user-123' }, ip: '1.2.3.4' }),
    );

    expect(allowed).toBe(true);
    expect(rateLimitService.consumePolicy).toHaveBeenCalledWith(
      'group-write',
      'user-123',
    );
  });

  it('falls back to request.ip when user.sub is missing', async () => {
    reflector.getAllAndOverride.mockReturnValue('profile-write');

    const allowed = await guard.canActivate(createContext({ ip: '10.0.0.1' }));

    expect(allowed).toBe(true);
    expect(rateLimitService.consumePolicy).toHaveBeenCalledWith(
      'profile-write',
      '10.0.0.1',
    );
  });
});
