import { GUARDS_METADATA } from '@nestjs/common/constants';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { RATE_LIMIT_POLICY_KEY } from '@/commons/decorators/rate-limit.decorator';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { PrismaService } from '@/database/prisma.service';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import { InvitesController } from './invites.controller';
import { InvitesService } from './invites.service';

describe('InvitesController', () => {
  let controller: InvitesController;
  let invitesService: {
    createInvite: jest.Mock;
    findUserPendingInvites: jest.Mock;
    acceptInvite: jest.Mock;
    declineInvite: jest.Mock;
  };

  beforeEach(async () => {
    invitesService = {
      createInvite: jest.fn().mockResolvedValue({ id: 'inv-1' }),
      findUserPendingInvites: jest.fn().mockResolvedValue([]),
      acceptInvite: jest.fn().mockResolvedValue({ status: 'ACCEPTED' }),
      declineInvite: jest.fn().mockResolvedValue({ status: 'DECLINED' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [InvitesController],
      providers: [
        { provide: InvitesService, useValue: invitesService },
        { provide: RateLimitService, useValue: { consumePolicy: jest.fn() } },
        { provide: JwtService, useValue: { verifyAsync: jest.fn() } },
        {
          provide: PrismaService,
          useValue: { user: { findUnique: jest.fn() } },
        },
      ],
    }).compile();

    controller = module.get<InvitesController>(InvitesController);
  });

  it('delegates invite creation, lookup, accept, and decline to InvitesService', async () => {
    const createDto = {
      groupId: 'group-1',
      email: 'friend@example.com',
    };

    await controller.createInvite('org-1', createDto);
    await controller.findUserPendingInvites('user-2');
    await controller.acceptInvite('user-2', 'inv-1');
    await controller.declineInvite('user-2', 'inv-1');

    expect(invitesService.createInvite).toHaveBeenCalledWith(
      'org-1',
      createDto,
    );
    expect(invitesService.findUserPendingInvites).toHaveBeenCalledWith(
      'user-2',
    );
    expect(invitesService.acceptInvite).toHaveBeenCalledWith('user-2', 'inv-1');
    expect(invitesService.declineInvite).toHaveBeenCalledWith(
      'user-2',
      'inv-1',
    );
  });

  it('attaches JwtAuthGuard, RateLimitGuard, and invite-write policy to write routes', () => {
    const writeMethods = [
      InvitesController.prototype.createInvite,
      InvitesController.prototype.acceptInvite,
      InvitesController.prototype.declineInvite,
    ];

    for (const method of writeMethods) {
      expect(Reflect.getMetadata(GUARDS_METADATA, method)).toEqual([
        JwtAuthGuard,
        RateLimitGuard,
      ]);
      expect(Reflect.getMetadata(RATE_LIMIT_POLICY_KEY, method)).toBe(
        'invite-write',
      );
    }

    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        InvitesController.prototype.findUserPendingInvites,
      ),
    ).toEqual([JwtAuthGuard]);
  });
});
