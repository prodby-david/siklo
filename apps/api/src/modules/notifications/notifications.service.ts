import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { NotificationsRepository } from './notifications.repository';
import { CreateNotificationDTO } from '@siklo/shared-schemas';
import { WebsocketService } from '../websocket/websocket.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly notificationsRepository: NotificationsRepository,
    private readonly websocketService: WebsocketService,
  ) {}

  async createNotification(dto: CreateNotificationDTO) {
    try {
      const notification =
        await this.notificationsRepository.createNotification(dto);
      this.websocketService.sendUserNotification(dto.userId, notification);
      return notification;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to create notification for user ${dto.userId}: ${message}`,
      );
      return null;
    }
  }

  async createNotificationsMany(dtos: CreateNotificationDTO[]) {
    if (dtos.length === 0) return [];
    try {
      const notifications =
        await this.notificationsRepository.createNotificationsMany(dtos);
      for (const notification of notifications) {
        this.websocketService.sendUserNotification(
          notification.userId,
          notification,
        );
      }
      return notifications;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to create batch notifications: ${message}`);
      return [];
    }
  }

  async getUserNotifications(userId: string) {
    return this.notificationsRepository.getUserNotification(userId);
  }

  async markNotificationRead(notificationId: string, userId: string) {
    const result = await this.notificationsRepository.markNotificationRead(
      notificationId,
      userId,
    );
    if (result.count === 0) {
      throw new NotFoundException('Notification not found');
    }
    return result;
  }

  async markAllNotificationRead(userId: string) {
    return this.notificationsRepository.markAllNotificationRead(userId);
  }
}
