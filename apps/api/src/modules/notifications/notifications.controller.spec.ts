import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Test, TestingModule } from '@nestjs/testing';
import { RATE_LIMIT_POLICY_KEY } from '@/commons/decorators/rate-limit.decorator';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@/database/prisma.service';

describe('NotificationsController', () => {
  let controller: NotificationsController;
  let notificationService: {
    getUserNotifications: jest.Mock;
    markNotificationRead: jest.Mock;
    markAllNotificationRead: jest.Mock;
  };

  beforeEach(async () => {
    notificationService = {
      getUserNotifications: jest.fn().mockResolvedValue([]),
      markNotificationRead: jest.fn().mockResolvedValue({ count: 1 }),
      markAllNotificationRead: jest.fn().mockResolvedValue({ count: 3 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        {
          provide: NotificationsService,
          useValue: notificationService,
        },
        {
          provide: RateLimitService,
          useValue: { consumePolicy: jest.fn() },
        },
        {
          provide: JwtService,
          useValue: {
            verifyAsync: jest.fn(),
          },
        },
        {
          provide: PrismaService,
          useValue: { user: { findUnique: jest.fn() } },
        },
      ],
    }).compile();

    controller = module.get<NotificationsController>(NotificationsController);
  });

  it('delegates getNotifications, markNotificationRead, and markAllNotificationsRead', async () => {
    await expect(controller.getNotifications('user-1')).resolves.toEqual([]);
    await expect(
      controller.markNotificationRead('notif-1', 'user-1'),
    ).resolves.toEqual({ count: 1 });
    await expect(
      controller.markAllNotificationsRead('user-1'),
    ).resolves.toEqual({ count: 3 });

    expect(notificationService.getUserNotifications).toHaveBeenCalledWith(
      'user-1',
    );
    expect(notificationService.markNotificationRead).toHaveBeenCalledWith(
      'notif-1',
      'user-1',
    );
    expect(notificationService.markAllNotificationRead).toHaveBeenCalledWith(
      'user-1',
    );
  });

  it('protects notification routes with JwtAuthGuard and throttles write routes', () => {
    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        NotificationsController.prototype.getNotifications,
      ),
    ).toEqual([JwtAuthGuard]);

    for (const method of [
      NotificationsController.prototype.markNotificationRead,
      NotificationsController.prototype.markAllNotificationsRead,
    ]) {
      expect(Reflect.getMetadata(GUARDS_METADATA, method)).toEqual([
        JwtAuthGuard,
        RateLimitGuard,
      ]);
      expect(Reflect.getMetadata(RATE_LIMIT_POLICY_KEY, method)).toBe(
        'notification-write',
      );
    }
  });
});
