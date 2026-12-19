import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@/database/prisma.service';

describe('ActivityController', () => {
  let controller: ActivityController;
  let activityService: { getGroupActivities: jest.Mock };

  beforeEach(async () => {
    activityService = {
      getGroupActivities: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ActivityController],
      providers: [
        {
          provide: ActivityService,
          useValue: activityService,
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

    controller = module.get<ActivityController>(ActivityController);
  });

  it('delegates getGroupActivities with groupId and userId', async () => {
    const items = [{ id: 'act-1' }];
    activityService.getGroupActivities.mockResolvedValue(items);

    const result = await controller.getGroupActivities('group-1', 'user-1');

    expect(activityService.getGroupActivities).toHaveBeenCalledWith(
      'group-1',
      'user-1',
    );
    expect(result).toEqual(items);
  });

  it('protects getGroupActivities with JwtAuthGuard', () => {
    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        ActivityController.prototype.getGroupActivities,
      ),
    ).toEqual([JwtAuthGuard]);
  });
});
