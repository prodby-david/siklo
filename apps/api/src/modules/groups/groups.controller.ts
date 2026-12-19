import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  UseGuards,
  Delete,
  Patch,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { RateLimitPolicy } from '@/commons/decorators/rate-limit.decorator';
import { CurrentUser } from '@/commons/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/commons/pipes/zod-validation.pipe';
import { GroupsCoreService } from './services/groups-core.service';
import { GroupsCycleService } from './services/groups-cycle.service';
import { GroupsMembersService } from './services/groups-members.service';
import { GroupsTurnsService } from './services/groups-turns.service';
import {
  createGroupSchema,
  joinGroupBodySchema,
  updateGroupSchema,
  groupStatusQuerySchema,
  sendAnnouncementSchema,
  selectSlotSchema,
  type CreateGroupDTO as CreateGroupData,
  type JoinGroupBodyDTO,
  type UpdateGroupDTO,
  type GroupStatusQuery,
  type SendAnnouncementDTO,
  type SelectSlotDTO,
} from '@siklo/shared-schemas';

@Controller('groups')
export class GroupsController {
  constructor(
    private readonly groupsCoreService: GroupsCoreService,
    private readonly groupsCycleService: GroupsCycleService,
    private readonly groupsMembersService: GroupsMembersService,
    private readonly groupsTurnsService: GroupsTurnsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async createGroup(
    @Body(new ZodValidationPipe(createGroupSchema))
    createGroupDto: CreateGroupData,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsCoreService.createGroup(createGroupDto, userId);
  }

  @Post('memberships')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async joinGroup(
    @Body(new ZodValidationPipe(joinGroupBodySchema))
    joinGroupDto: JoinGroupBodyDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsMembersService.joinGroup(joinGroupDto, userId);
  }

  @Post(':id/cycles')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async startGroupCycle(
    @Param('id', ParseUUIDPipe) groupId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsCycleService.startGroupCycle(groupId, userId);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getUserGroup(
    @CurrentUser('sub') userId: string,
    @Query('status', new ZodValidationPipe(groupStatusQuerySchema))
    status?: GroupStatusQuery,
  ) {
    return this.groupsCoreService.getUsersGroup(userId, status);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getGroupById(
    @Param('id', ParseUUIDPipe) groupId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsCoreService.getGroupById(groupId, userId);
  }

  @Post(':id/announcements')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async sendAnnouncement(
    @Param('id', ParseUUIDPipe) groupId: string,
    @Body(new ZodValidationPipe(sendAnnouncementSchema))
    body: SendAnnouncementDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsTurnsService.sendAnnouncement(
      groupId,
      body.message,
      userId,
    );
  }

  @Delete(':id/members/:memberUserId')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async removeMember(
    @Param('id', ParseUUIDPipe) groupId: string,
    @Param('memberUserId', ParseUUIDPipe) memberUserId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsMembersService.removeMember(
      groupId,
      memberUserId,
      userId,
    );
  }

  @Patch(':id/members/me/slot')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async selectSlot(
    @Param('id', ParseUUIDPipe) groupId: string,
    @Body(new ZodValidationPipe(selectSlotSchema))
    body: SelectSlotDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsTurnsService.selectSlot(groupId, body.position, userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async deleteGroup(
    @Param('id', ParseUUIDPipe) groupId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsCoreService.deleteGroup(groupId, userId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('group-write')
  async updateGroup(
    @Param('id', ParseUUIDPipe) groupId: string,
    @Body(new ZodValidationPipe(updateGroupSchema)) body: UpdateGroupDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.groupsCoreService.updateGroup(groupId, body, userId);
  }
}
