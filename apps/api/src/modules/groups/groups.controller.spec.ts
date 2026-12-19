import { GUARDS_METADATA } from '@nestjs/common/constants';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { RATE_LIMIT_POLICY_KEY } from '@/commons/decorators/rate-limit.decorator';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { PrismaService } from '@/database/prisma.service';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import { GroupsController } from './groups.controller';
import { GroupsCoreService } from './services/groups-core.service';
import { GroupsCycleService } from './services/groups-cycle.service';
import { GroupsMembersService } from './services/groups-members.service';
import { GroupsTurnsService } from './services/groups-turns.service';

describe('GroupsController', () => {
  let controller: GroupsController;
  let groupsCoreService: {
    createGroup: jest.Mock;
    getUsersGroup: jest.Mock;
    getGroupById: jest.Mock;
    deleteGroup: jest.Mock;
    updateGroup: jest.Mock;
  };
  let groupsCycleService: {
    startGroupCycle: jest.Mock;
  };
  let groupsMembersService: {
    joinGroup: jest.Mock;
    removeMember: jest.Mock;
  };
  let groupsTurnsService: {
    sendAnnouncement: jest.Mock;
    selectSlot: jest.Mock;
  };

  beforeEach(async () => {
    groupsCoreService = {
      createGroup: jest.fn().mockResolvedValue({ id: 'group-1' }),
      getUsersGroup: jest.fn().mockResolvedValue([]),
      getGroupById: jest.fn().mockResolvedValue({ id: 'group-1' }),
      deleteGroup: jest.fn().mockResolvedValue({ message: 'Deleted' }),
      updateGroup: jest.fn().mockResolvedValue({ id: 'group-1' }),
    };
    groupsCycleService = {
      startGroupCycle: jest.fn().mockResolvedValue({ id: 'group-1' }),
    };
    groupsMembersService = {
      joinGroup: jest.fn().mockResolvedValue({ groupId: 'group-1' }),
      removeMember: jest.fn().mockResolvedValue({ message: 'Removed' }),
    };
    groupsTurnsService = {
      sendAnnouncement: jest.fn().mockResolvedValue({ ok: true }),
      selectSlot: jest.fn().mockResolvedValue({ position: 2 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GroupsController],
      providers: [
        { provide: GroupsCoreService, useValue: groupsCoreService },
        { provide: GroupsCycleService, useValue: groupsCycleService },
        { provide: GroupsMembersService, useValue: groupsMembersService },
        { provide: GroupsTurnsService, useValue: groupsTurnsService },
        { provide: RateLimitService, useValue: { consumePolicy: jest.fn() } },
        { provide: JwtService, useValue: { verifyAsync: jest.fn() } },
        {
          provide: PrismaService,
          useValue: { user: { findUnique: jest.fn() } },
        },
      ],
    }).compile();

    controller = module.get<GroupsController>(GroupsController);
  });

  it('delegates core, member, and turn operations with userId', async () => {
    const createDto = {
      name: 'Circle',
      description: 'Pool',
      contributionAmount: 500,
      cycleDuration: 1,
      billingCycle: 'MONTHLY' as const,
      maxMembers: 5,
      payoutSequence: 'MANUAL' as const,
      allowedPaymentMethods: ['CASH' as const],
      paymentDetails: 'Cash',
      gracePeriodDays: 0,
      latePenaltyAmount: 0,
      isOrganizerParticipating: true,
      organizerFeeAmount: 0,
    };

    await controller.createGroup(createDto, 'user-1');
    await controller.joinGroup({ inviteCode: 'ABC123' }, 'user-2');
    await controller.startGroupCycle('group-1', 'user-1');
    await controller.getUserGroup('user-1', 'ACTIVE');
    await controller.getGroupById('group-1', 'user-1');
    await controller.sendAnnouncement(
      'group-1',
      { message: 'Reminder' },
      'user-1',
    );
    await controller.removeMember('group-1', 'user-2', 'user-1');
    await controller.selectSlot('group-1', { position: 2 }, 'user-2');
    await controller.deleteGroup('group-1', 'user-1');
    await controller.updateGroup('group-1', { name: 'Renamed' }, 'user-1');

    expect(groupsCoreService.createGroup).toHaveBeenCalledWith(
      createDto,
      'user-1',
    );
    expect(groupsMembersService.joinGroup).toHaveBeenCalledWith(
      { inviteCode: 'ABC123' },
      'user-2',
    );
    expect(groupsCycleService.startGroupCycle).toHaveBeenCalledWith(
      'group-1',
      'user-1',
    );
    expect(groupsCoreService.getUsersGroup).toHaveBeenCalledWith(
      'user-1',
      'ACTIVE',
    );
    expect(groupsCoreService.getGroupById).toHaveBeenCalledWith(
      'group-1',
      'user-1',
    );
    expect(groupsTurnsService.sendAnnouncement).toHaveBeenCalledWith(
      'group-1',
      'Reminder',
      'user-1',
    );
    expect(groupsMembersService.removeMember).toHaveBeenCalledWith(
      'group-1',
      'user-2',
      'user-1',
    );
    expect(groupsTurnsService.selectSlot).toHaveBeenCalledWith(
      'group-1',
      2,
      'user-2',
    );
    expect(groupsCoreService.deleteGroup).toHaveBeenCalledWith(
      'group-1',
      'user-1',
    );
    expect(groupsCoreService.updateGroup).toHaveBeenCalledWith(
      'group-1',
      { name: 'Renamed' },
      'user-1',
    );
  });

  it('attaches JwtAuthGuard, RateLimitGuard, and group-write policy to mutations', () => {
    const writeMethods = [
      GroupsController.prototype.createGroup,
      GroupsController.prototype.joinGroup,
      GroupsController.prototype.startGroupCycle,
      GroupsController.prototype.sendAnnouncement,
      GroupsController.prototype.removeMember,
      GroupsController.prototype.selectSlot,
      GroupsController.prototype.deleteGroup,
      GroupsController.prototype.updateGroup,
    ];

    for (const method of writeMethods) {
      expect(Reflect.getMetadata(GUARDS_METADATA, method)).toEqual([
        JwtAuthGuard,
        RateLimitGuard,
      ]);
      expect(Reflect.getMetadata(RATE_LIMIT_POLICY_KEY, method)).toBe(
        'group-write',
      );
    }

    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        GroupsController.prototype.getUserGroup,
      ),
    ).toEqual([JwtAuthGuard]);
    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        GroupsController.prototype.getGroupById,
      ),
    ).toEqual([JwtAuthGuard]);
  });
});
