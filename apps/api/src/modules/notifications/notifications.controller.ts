import {
  Controller,
  Get,
  Patch,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { RateLimitPolicy } from '@/commons/decorators/rate-limit.decorator';
import { CurrentUser } from '@/commons/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationService: NotificationsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getNotifications(@CurrentUser('sub') userId: string) {
    return this.notificationService.getUserNotifications(userId);
  }

  @Patch(':notificationId/read-status')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('notification-write')
  async markNotificationRead(
    @Param('notificationId', ParseUUIDPipe) notificationId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.notificationService.markNotificationRead(
      notificationId,
      userId,
    );
  }

  @Patch('read-status')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('notification-write')
  async markAllNotificationsRead(@CurrentUser('sub') userId: string) {
    return this.notificationService.markAllNotificationRead(userId);
  }
}
