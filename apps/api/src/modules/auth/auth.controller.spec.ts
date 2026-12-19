import { GUARDS_METADATA } from '@nestjs/common/constants';
import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Request, Response } from 'express';
import { RATE_LIMIT_POLICY_KEY } from '@/commons/decorators/rate-limit.decorator';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import {
  ACCESS_TOKEN_MAX_AGE_MS,
  getAccessTokenCookieOptions,
} from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: {
    signIn: jest.Mock;
    signOut: jest.Mock;
  };
  let rateLimitService: {
    checkLoginAllowed: jest.Mock;
    resetLoginAttempts: jest.Mock;
    consumeLoginFailure: jest.Mock;
    consumePolicy: jest.Mock;
  };

  beforeEach(async () => {
    authService = {
      signIn: jest.fn(),
      signOut: jest.fn(),
    };
    rateLimitService = {
      checkLoginAllowed: jest.fn().mockResolvedValue(undefined),
      resetLoginAttempts: jest.fn().mockResolvedValue(undefined),
      consumeLoginFailure: jest.fn().mockResolvedValue(undefined),
      consumePolicy: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: RateLimitService, useValue: rateLimitService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('checks rate limits, sets access_token cookie, and resets login attempts on signIn', async () => {
    const req = { ip: '10.0.0.1' } as Request;
    const res = { cookie: jest.fn() } as unknown as Response;
    authService.signIn.mockResolvedValue({ accessToken: 'jwt-token' });

    const result = await controller.signIn(
      req,
      { email: 'user@example.com', password: 'password123' },
      res,
    );

    expect(rateLimitService.checkLoginAllowed).toHaveBeenCalledWith(
      '10.0.0.1',
      'user@example.com',
    );
    expect(authService.signIn).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'password123',
    });
    expect(rateLimitService.resetLoginAttempts).toHaveBeenCalledWith(
      '10.0.0.1',
      'user@example.com',
    );
    expect(res.cookie).toHaveBeenCalledWith('access_token', 'jwt-token', {
      ...getAccessTokenCookieOptions(),
      maxAge: ACCESS_TOKEN_MAX_AGE_MS,
    });
    expect(result).toEqual({ message: 'Login successful' });
  });

  it('consumes login failure rate limit when authService throws UnauthorizedException', async () => {
    const req = { ip: '10.0.0.2' } as Request;
    const res = { cookie: jest.fn() } as unknown as Response;
    authService.signIn.mockRejectedValue(
      new UnauthorizedException('Invalid credentials'),
    );

    await expect(
      controller.signIn(
        req,
        { email: 'user@example.com', password: 'wrong' },
        res,
      ),
    ).rejects.toThrow(UnauthorizedException);

    expect(rateLimitService.consumeLoginFailure).toHaveBeenCalledWith(
      '10.0.0.2',
      'user@example.com',
    );
    expect(res.cookie).not.toHaveBeenCalled();
  });

  it('revokes token, attaches signout rate limit guard, and clears access_token cookie on signOut', async () => {
    const req = {
      cookies: { access_token: 'jwt-token' },
    } as unknown as Request;
    const res = { clearCookie: jest.fn() } as unknown as Response;
    authService.signOut.mockResolvedValue(undefined);

    const result = await controller.signOut(req, res);

    expect(authService.signOut).toHaveBeenCalledWith('jwt-token');
    expect(res.clearCookie).toHaveBeenCalledWith(
      'access_token',
      getAccessTokenCookieOptions(),
    );
    expect(result).toEqual({ message: 'Logout successful' });
    expect(
      Reflect.getMetadata(GUARDS_METADATA, AuthController.prototype.signOut),
    ).toEqual([RateLimitGuard]);
    expect(
      Reflect.getMetadata(
        RATE_LIMIT_POLICY_KEY,
        AuthController.prototype.signOut,
      ),
    ).toBe('auth-signout');
  });
});
