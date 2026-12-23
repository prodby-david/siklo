import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/database/prisma.service';
import generateInviteCode from '@/commons/utils/generateInviteCode';
import { GroupsRepository } from '../groups.repository';
import {
  CreateGroupDTO as CreateGroupData,
  GROUP_RULE_LIMITS,
  UpdateGroupDTO,
  computeGroupCompletion,
  getMissingPaymentMethods,
  SUBSCRIPTION_PLAN_LIMITS,
  resolveSubscriptionPlanKey,
} from '@siklo/shared-schemas';
import { ActivityService } from '../../activity/activity.service';
import { computeNextPayoutee } from '@/commons/utils/computeNextPayoutee';
import { S3Service } from '@/infrastructure/s3/s3.service';

@Injectable()
export class GroupsCoreService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly groupsRepository: GroupsRepository,
    private readonly activityService: ActivityService,
    private readonly s3Service: S3Service,
  ) {}

  async getExistingGroup(groupId: string, userId: string) {
    const group = await this.groupsRepository.getGroupById(groupId, userId);
    if (!group) {
      throw new NotFoundException('Group not found');
    }
    return group;
  }

  async getGroupAccessSummary(groupId: string, userId: string) {
    const group = await this.groupsRepository.findGroupAccessSummary(
      groupId,
      userId,
    );
    if (!group) {
      throw new NotFoundException('Group not found');
    }
    return group;
  }

  private assertAllowedMethodsConfigured(
    paymentAccounts: unknown,
    allowedPaymentMethods?: readonly string[] | null,
  ) {
    const missingMethods = getMissingPaymentMethods(
      paymentAccounts,
      allowedPaymentMethods,
    );
    if (missingMethods.length > 0) {
      throw new ForbiddenException(
        'Configure matching digital payment account details in Settings before enabling online payment channels',
      );
    }
  }

  private resolvePlanLimits(subscriptionPlan?: string | null) {
    const planKey = resolveSubscriptionPlanKey(subscriptionPlan);
    return {
      planKey,
      limits: SUBSCRIPTION_PLAN_LIMITS[planKey],
    };
  }

  async createGroup(dto: CreateGroupData, userId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      await this.groupsRepository.lockUserForUpdate(tx, userId);

      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          paymentAccounts: true,
          subscriptionPlan: true,
        },
      });
      this.assertAllowedMethodsConfigured(
        user?.paymentAccounts,
        dto.allowedPaymentMethods,
      );

      const { planKey, limits } = this.resolvePlanLimits(
        user?.subscriptionPlan,
      );

      if (dto.maxMembers > limits.maxMembersPerGroup) {
        throw new ForbiddenException(
          `Your ${planKey} plan supports up to ${limits.maxMembersPerGroup} members per group`,
        );
      }

      const ownedGroups =
        await this.groupsRepository.findOwnedGroupsForPlanLimit(tx, userId);

      const activeOwnedGroupCount = ownedGroups.filter(
        (group) => !computeGroupCompletion(group).isComplete,
      ).length;

      if (
        limits.maxActiveOwnedGroups !== null &&
        activeOwnedGroupCount >= limits.maxActiveOwnedGroups
      ) {
        throw new ForbiddenException(
          `Your ${planKey} plan supports up to ${limits.maxActiveOwnedGroups} active groups`,
        );
      }

      const isOrganizerParticipating = dto.isOrganizerParticipating ?? true;
      const organizerFeeAmount = isOrganizerParticipating
        ? 0
        : (dto.organizerFeeAmount ?? 0);

      if (!isOrganizerParticipating && organizerFeeAmount <= 0) {
        throw new BadRequestException(
          'Organizer fee is required when organizer is not participating in the cycle',
        );
      }

      if (isOrganizerParticipating) {
        const userMemberships =
          await this.groupsRepository.findUserMembershipsForGroupLimit(
            tx,
            userId,
          );
        const activeJoinedCount = userMemberships.filter(
          (membership) => !computeGroupCompletion(membership.group).isComplete,
        ).length;

        if (
          activeJoinedCount >= GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser
        ) {
          throw new ConflictException(
            `You can only be part of up to ${GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser} active groups`,
          );
        }
      }

      const existingGroup = await this.groupsRepository.findGroupByName(
        tx,
        dto.name,
      );

      if (existingGroup) {
        throw new ConflictException('Group name already exists');
      }

      const inviteCode = generateInviteCode();

      let group;
      try {
        group = await tx.group.create({
          data: {
            name: dto.name,
            description: dto.description,
            contributionAmount: dto.contributionAmount,
            billingCycle: dto.billingCycle,
            payoutSequence: dto.payoutSequence,
            cycleDuration: dto.cycleDuration,
            maxMembers: dto.maxMembers,
            allowedPaymentMethods: dto.allowedPaymentMethods,
            paymentDetails: dto.paymentDetails,
            gracePeriodDays: dto.gracePeriodDays ?? 0,
            latePenaltyAmount: dto.latePenaltyAmount ?? 0,
            isOrganizerParticipating,
            organizerFeeAmount,
            inviteCode,
            organizerId: userId,
            startDate: null,
          },
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          throw new ConflictException('Group name already exists');
        }
        throw error;
      }

      if (isOrganizerParticipating) {
        await this.groupsRepository.createMembership(
          tx,
          {
            groupId: group.id,
            userId,
          },
          1,
        );

        const activity = await this.activityService.createActivity(
          {
            userId,
            groupId: group.id,
            activityType: 'ROTATED',
            description: 'Joined the group as Organizer at Slot #1',
          },
          tx,
        );

        return { group, activity };
      }

      const activity = await this.activityService.createActivity(
        {
          userId,
          groupId: group.id,
          activityType: 'ANNOUNCEMENT',
          description:
            'Created group as Manager / Facilitator (Excluded from cycle)',
        },
        tx,
      );

      return { group, activity };
    });

    this.activityService.broadcastActivity(result.activity);

    return {
      message: 'Group created successfully',
      group: result.group,
    };
  }

  async getUsersGroup(userId: string, status?: string) {
    const groups = await this.groupsRepository.getUserGroup(userId);

    const processedGroups = await Promise.all(
      groups.map(async (group) => {
        const completion = computeGroupCompletion(group);

        const computedStatus = completion.isComplete
          ? 'COMPLETED'
          : group.startDate
            ? 'ACTIVE'
            : 'PENDING';

        const memberships = await Promise.all(
          (group.memberships ?? []).map(async (member) =>
            member.user
              ? {
                  ...member,
                  user: {
                    ...member.user,
                    avatarUrl: await this.s3Service.signOptionalKey(
                      member.user.avatarUrl,
                    ),
                  },
                }
              : member,
          ),
        );

        return {
          ...group,
          memberships,
          inviteCode: group.organizerId === userId ? group.inviteCode : null,
          isCycleDone: completion.isComplete,
          status: computedStatus,
        };
      }),
    );

    if (status) {
      return processedGroups.filter((g) => g.status === status);
    }

    return processedGroups;
  }

  async getGroupById(groupId: string, userId: string) {
    const group = await this.getExistingGroup(groupId, userId);
    const isOrganizer = group.organizerId === userId;

    const memberships = (group.memberships ?? []).map((member) => {
      const canViewPaymentAccounts = isOrganizer || member.userId === userId;

      if (canViewPaymentAccounts) {
        return member;
      }

      return {
        ...member,
        user: {
          id: member.user.id,
          name: member.user.name,
          avatarUrl: member.user.avatarUrl,
        },
      };
    });

    const payments = (group.payments ?? []).map((payment) => {
      if (isOrganizer || payment.userId === userId) {
        return payment;
      }

      return {
        ...payment,
        proofUrl: null,
        referenceNumber: null,
        rejectionProofUrl: null,
        rejectionReason: null,
      };
    });

    const rounds = (group.rounds ?? []).map((round) => {
      if (isOrganizer || round.recipientId === userId) {
        return round;
      }

      return {
        ...round,
        disbursementProofUrl: null,
        disbursementReferenceNumber: null,
        receiptNotes: null,
      };
    });

    const [signedMemberships, signedPayments, signedRounds] = await Promise.all(
      [
        Promise.all(
          memberships.map(async (member) => ({
            ...member,
            user: {
              ...member.user,
              avatarUrl: await this.s3Service.signOptionalKey(
                member.user.avatarUrl,
              ),
            },
          })),
        ),
        Promise.all(
          payments.map(async (payment) => ({
            ...payment,
            proofUrl: await this.s3Service.signOptionalKey(payment.proofUrl),
            rejectionProofUrl: await this.s3Service.signOptionalKey(
              payment.rejectionProofUrl,
            ),
          })),
        ),
        Promise.all(
          rounds.map(async (round) => ({
            ...round,
            disbursementProofUrl: await this.s3Service.signOptionalKey(
              round.disbursementProofUrl,
            ),
          })),
        ),
      ],
    );

    return {
      ...group,
      inviteCode: isOrganizer ? group.inviteCode : null,
      memberships: signedMemberships,
      payments: signedPayments,
      rounds: signedRounds,
      nextPayoutee: computeNextPayoutee({
        ...group,
        memberships: signedMemberships,
        rounds: signedRounds,
      }),
    };
  }

  async getGroupForInvite(
    groupId: string,
    organizerId: string,
    tx?: Prisma.TransactionClient,
  ) {
    return this.groupsRepository.findGroupForInvite(groupId, organizerId, tx);
  }

  async deleteGroup(groupId: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.groupsRepository.lockGroupForUpdate(tx, groupId);

      const group = await tx.group.findUnique({
        where: { id: groupId },
        select: {
          id: true,
          organizerId: true,
          startDate: true,
          memberships: {
            select: { userId: true },
          },
        },
      });

      if (!group) {
        throw new NotFoundException('Group not found');
      }

      if (group.organizerId !== userId) {
        throw new ForbiddenException('Only the organizer can delete the group');
      }

      if (group.startDate) {
        throw new ConflictException(
          'Cannot delete a group whose cycle has already started',
        );
      }

      if (group.memberships.some((member) => member.userId !== userId)) {
        throw new ConflictException(
          'Cannot delete a group while other members are still joined',
        );
      }

      await tx.group.delete({
        where: { id: groupId },
      });

      return {
        message: 'Group deleted successfully',
      };
    });
  }

  async updateGroup(groupId: string, dto: UpdateGroupDTO, userId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      await this.groupsRepository.lockGroupForUpdate(tx, groupId);

      const group = await tx.group.findUnique({
        where: { id: groupId },
        include: {
          memberships: {
            select: { userId: true, position: true },
          },
          rounds: {
            select: { status: true },
          },
          payments: {
            where: { status: 'VERIFIED' },
            select: {
              status: true,
              userId: true,
              organizerFeeAmount: true,
            },
          },
        },
      });

      if (!group) {
        throw new NotFoundException('Group not found');
      }

      if (group.organizerId !== userId) {
        throw new ForbiddenException('Only the organizer can edit this group');
      }

      if (computeGroupCompletion(group).isComplete) {
        throw new ConflictException(
          'Cannot edit a group whose cycle has already completed',
        );
      }

      if (group.startDate) {
        const hasCoreEdits =
          dto.name !== undefined ||
          dto.contributionAmount !== undefined ||
          dto.maxMembers !== undefined ||
          dto.billingCycle !== undefined ||
          dto.payoutSequence !== undefined ||
          dto.gracePeriodDays !== undefined ||
          dto.latePenaltyAmount !== undefined;

        if (hasCoreEdits) {
          throw new BadRequestException(
            'Group parameters cannot be modified once the cycle has started',
          );
        }
      }

      if (
        dto.maxMembers !== undefined ||
        dto.allowedPaymentMethods !== undefined
      ) {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: {
            subscriptionPlan: true,
            paymentAccounts: true,
          },
        });

        if (dto.maxMembers !== undefined) {
          const { planKey, limits } = this.resolvePlanLimits(
            user?.subscriptionPlan,
          );
          if (dto.maxMembers > limits.maxMembersPerGroup) {
            throw new ForbiddenException(
              `Your ${planKey} plan supports up to ${limits.maxMembersPerGroup} members per group`,
            );
          }

          const highestOccupiedPosition = group.memberships.reduce(
            (max, m) => Math.max(max, m.position),
            0,
          );
          const minRequiredCapacity = Math.max(
            group.memberships.length,
            highestOccupiedPosition,
          );

          if (dto.maxMembers < minRequiredCapacity) {
            throw new ConflictException(
              `Member capacity cannot be less than ${minRequiredCapacity} due to existing members or occupied slots`,
            );
          }
        }

        if (dto.allowedPaymentMethods !== undefined) {
          this.assertAllowedMethodsConfigured(
            user?.paymentAccounts,
            dto.allowedPaymentMethods,
          );
        }
      }

      let updatedGroup;
      try {
        updatedGroup = await this.groupsRepository.updateGroup(
          groupId,
          dto,
          tx,
        );
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          throw new ConflictException('Group name already exists');
        }
        throw error;
      }

      const activity = await this.activityService.createActivity(
        {
          userId,
          groupId,
          activityType: 'ANNOUNCEMENT',
          description: 'Group settings were updated by the organizer',
        },
        tx,
      );

      return { updatedGroup, activity };
    });

    this.activityService.broadcastActivity(result.activity);

    return {
      message: 'Group updated successfully',
      group: result.updatedGroup,
    };
  }
}
