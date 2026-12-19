import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { ActivityRepository } from './activity.repository';
import { PrismaService } from '@/database/prisma.service';
import { WebsocketService } from '../websocket/websocket.service';

describe('ActivityService', () => {
  let service: ActivityService;
  let activityRepo: {
    createActivity: jest.Mock;
    getGroupActivities: jest.Mock;
  };
  let prisma: {
    group: { findFirst: jest.Mock };
  };
  let websocket: {
    broadcastActivity: jest.Mock;
  };

  beforeEach(async () => {
    activityRepo = {
      createActivity: jest.fn(),
      getGroupActivities: jest.fn(),
    };

    prisma = {
      group: { findFirst: jest.fn() },
    };

    websocket = {
      broadcastActivity: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActivityService,
        { provide: ActivityRepository, useValue: activityRepo },
        { provide: PrismaService, useValue: prisma },
        { provide: WebsocketService, useValue: websocket },
      ],
    }).compile();

    service = module.get<ActivityService>(ActivityService);
  });

  it('persists and broadcasts immediately when no transaction client is passed', async () => {
    const created = { id: 'act-1', groupId: 'group-1', description: 'Test' };
    activityRepo.createActivity.mockResolvedValue(created);

    const result = await service.createActivity({
      userId: 'user-1',
      groupId: 'group-1',
      activityType: 'ANNOUNCEMENT',
      description: 'Test',
    });

    expect(result).toBe(created);
    expect(websocket.broadcastActivity).toHaveBeenCalledWith(
      'group-1',
      created,
    );
  });

  it('persists without broadcasting when a transaction client is passed', async () => {
    const created = { id: 'act-1', groupId: 'group-1', description: 'In tx' };
    const tx = {} as never;
    activityRepo.createActivity.mockResolvedValue(created);

    const result = await service.createActivity(
      {
        userId: 'user-1',
        groupId: 'group-1',
        activityType: 'ROTATED',
        description: 'In tx',
      },
      tx,
    );

    expect(result).toBe(created);
    expect(websocket.broadcastActivity).not.toHaveBeenCalled();

    service.broadcastActivity(result);
    expect(websocket.broadcastActivity).toHaveBeenCalledWith(
      'group-1',
      created,
    );
  });

  it('rejects non-members from reading group activities', async () => {
    prisma.group.findFirst.mockResolvedValue(null);

    await expect(
      service.getGroupActivities('group-1', 'outsider'),
    ).rejects.toThrow(ForbiddenException);
  });
});
