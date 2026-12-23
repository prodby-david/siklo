import { GUARDS_METADATA } from '@nestjs/common/constants';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import type { Request, Response } from 'express';
import { RATE_LIMIT_POLICY_KEY } from '@/commons/decorators/rate-limit.decorator';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { PrismaService } from '@/database/prisma.service';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import {
  ACCESS_TOKEN_MAX_AGE_MS,
  getAccessTokenCookieOptions,
} from '../auth/auth.constants';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: {
    createUser: jest.Mock;
    getCurrentUserName: jest.Mock;
    updateUserProfile: jest.Mock;
    changeUserPassword: jest.Mock;
    updatePaymentAccounts: jest.Mock;
  };
  let rateLimitService: {
    consumeSignupAttempt: jest.Mock;
    consumePasswordChangeAttempt: jest.Mock;
    consumePolicy: jest.Mock;
  };

  beforeEach(async () => {
    usersService = {
      createUser: jest.fn(),
      getCurrentUserName: jest.fn(),
      updateUserProfile: jest.fn(),
      changeUserPassword: jest.fn(),
      updatePaymentAccounts: jest.fn(),
    };
    rateLimitService = {
      consumeSignupAttempt: jest.fn().mockResolvedValue(undefined),
      consumePasswordChangeAttempt: jest.fn().mockResolvedValue(undefined),
      consumePolicy: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: usersService },
        { provide: RateLimitService, useValue: rateLimitService },
        { provide: JwtService, useValue: { verifyAsync: jest.fn() } },
        {
          provide: PrismaService,
          useValue: { user: { findUnique: jest.fn() } },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('consumes signup rate limit, creates user, and sets auth cookie', async () => {
    const req = { ip: '127.0.0.1' } as Request;
    const res = { cookie: jest.fn() } as unknown as Response;
    usersService.createUser.mockResolvedValue({
      message: 'Account created',
      accessToken: 'new-token',
    });

    const dto = {
      name: 'Juan',
      email: 'juan@example.com',
      password: 'password123',
      contactNumber: '09171234567',
      acceptedPolicies: true as const,
    };
    const result = await controller.createUser(req, dto, res);

    expect(rateLimitService.consumeSignupAttempt).toHaveBeenCalledWith(
      '127.0.0.1',
    );
    expect(usersService.createUser).toHaveBeenCalledWith(dto);
    expect(res.cookie).toHaveBeenCalledWith('access_token', 'new-token', {
      ...getAccessTokenCookieOptions(),
      maxAge: ACCESS_TOKEN_MAX_AGE_MS,
    });
    expect(result).toEqual({ message: 'Account created' });
  });

  it('refreshes cookie on email change and skips cookie when no new token returned', async () => {
    const res = { cookie: jest.fn() } as unknown as Response;
    usersService.updateUserProfile.mockResolvedValueOnce({
      message: 'Profile updated',
      accessToken: 'refreshed-token',
    });

    const first = await controller.updateProfileSettings(
      {
        name: 'Juan',
        email: 'next@example.com',
        contactNumber: '09171234567',
        currentPassword: 'secret',
      },
      'user-1',
      res,
    );
    expect(res.cookie).toHaveBeenCalledTimes(1);
    expect(first).toEqual({ message: 'Profile updated' });

    usersService.updateUserProfile.mockResolvedValueOnce({
      message: 'Profile updated',
    });
    const second = await controller.updateProfileSettings(
      {
        name: 'Updated Name',
        email: 'next@example.com',
        contactNumber: '09171234567',
      },
      'user-1',
      res,
    );
    expect(res.cookie).toHaveBeenCalledTimes(1);
    expect(second).toEqual({ message: 'Profile updated' });
  });

  it('consumes password change limit and clears auth cookie on changeUserPassword', async () => {
    const res = { clearCookie: jest.fn() } as unknown as Response;
    usersService.changeUserPassword.mockResolvedValue({
      message: 'Password updated',
    });

    const result = await controller.changeUserPassword(
      {
        currentPassword: 'old-password',
        newPassword: 'new-password-123',
        confirmNewPassword: 'new-password-123',
      },
      'user-1',
      res,
    );

    expect(rateLimitService.consumePasswordChangeAttempt).toHaveBeenCalledWith(
      'user-1',
    );
    expect(res.clearCookie).toHaveBeenCalledWith(
      'access_token',
      getAccessTokenCookieOptions(),
    );
    expect(result).toEqual({ message: 'Password updated' });
  });

  it('delegates getCurrentUserName and updatePaymentAccounts and sets rate limit metadata', async () => {
    usersService.getCurrentUserName.mockResolvedValue({ id: 'user-1' });
    usersService.updatePaymentAccounts.mockResolvedValue({ saved: true });

    await expect(controller.getCurrentUserName('user-1')).resolves.toEqual({
      id: 'user-1',
    });
    await expect(
      controller.updatePaymentAccounts(
        { gcashNumber: '09171234567' },
        'user-1',
      ),
    ).resolves.toEqual({ saved: true });

    expect(
      Reflect.getMetadata(
        RATE_LIMIT_POLICY_KEY,
        UsersController.prototype.updateProfileSettings,
      ),
    ).toBe('profile-write');
    expect(
      Reflect.getMetadata(
        RATE_LIMIT_POLICY_KEY,
        UsersController.prototype.updatePaymentAccounts,
      ),
    ).toBe('profile-write');
    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        UsersController.prototype.updateProfileSettings,
      ),
    ).toEqual([JwtAuthGuard, RateLimitGuard]);
  });
});
