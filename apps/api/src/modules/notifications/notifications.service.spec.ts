import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsRepository } from './notifications.repository';
import { WebsocketService } from '../websocket/websocket.service';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let repository: {
    createNotification: jest.Mock;
    createNotificationsMany: jest.Mock;
    getUserNotification: jest.Mock;
    markNotificationRead: jest.Mock;
    markAllNotificationRead: jest.Mock;
  };
  let websocketService: {
    sendUserNotification: jest.Mock;
  };

  beforeEach(async () => {
    repository = {
      createNotification: jest.fn(),
      createNotificationsMany: jest.fn(),
      getUserNotification: jest.fn(),
      markNotificationRead: jest.fn(),
      markAllNotificationRead: jest.fn(),
    };

    websocketService = {
      sendUserNotification: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: NotificationsRepository, useValue: repository },
        { provide: WebsocketService, useValue: websocketService },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  it('throws NotFoundException when markNotificationRead matches 0 rows', async () => {
    repository.markNotificationRead.mockResolvedValue({ count: 0 });

    await expect(
      service.markNotificationRead('notif-1', 'user-1'),
    ).rejects.toThrow(NotFoundException);
  });

  it('returns count when markNotificationRead succeeds', async () => {
    repository.markNotificationRead.mockResolvedValue({ count: 1 });

    const result = await service.markNotificationRead('notif-1', 'user-1');

    expect(result).toEqual({ count: 1 });
  });

  it('batches notification creation and emits per-user websocket events', async () => {
    const dtos = [
      {
        userId: 'user-1',
        groupId: 'group-1',
        notificationType: 'ANNOUNCEMENT' as const,
        description: 'Started',
      },
      {
        userId: 'user-2',
        groupId: 'group-1',
        notificationType: 'ANNOUNCEMENT' as const,
        description: 'Started',
      },
    ];
    repository.createNotificationsMany.mockResolvedValue([
      { id: 'n1', ...dtos[0] },
      { id: 'n2', ...dtos[1] },
    ]);

    const result = await service.createNotificationsMany(dtos);

    expect(result).toHaveLength(2);
    expect(websocketService.sendUserNotification).toHaveBeenCalledTimes(2);
    expect(websocketService.sendUserNotification).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({ id: 'n1' }),
    );
    expect(websocketService.sendUserNotification).toHaveBeenCalledWith(
      'user-2',
      expect.objectContaining({ id: 'n2' }),
    );
  });

  it('catches and logs transient notification errors without throwing', async () => {
    repository.createNotification.mockRejectedValue(new Error('DB timeout'));
    repository.createNotificationsMany.mockRejectedValue(
      new Error('DB timeout'),
    );

    await expect(
      service.createNotification({
        userId: 'user-1',
        groupId: 'group-1',
        notificationType: 'PAYMENT',
        description: 'Test',
      }),
    ).resolves.toBeNull();

    await expect(
      service.createNotificationsMany([
        {
          userId: 'user-1',
          groupId: 'group-1',
          notificationType: 'ANNOUNCEMENT',
          description: 'Test',
        },
      ]),
    ).resolves.toEqual([]);
    expect(websocketService.sendUserNotification).not.toHaveBeenCalled();
  });
});
