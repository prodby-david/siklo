import type { NotificationDTO } from "@siklo/shared-schemas";
import type {
  NotificationItem,
  NotificationCategory,
} from "../types/notification.types";
import { formatRelativeDate } from "@/shared/utils/formatDate";

function mapCategory(type: string): NotificationCategory {
  switch (type) {
    case "PAYMENT":
      return "PAYMENT";
    case "PAYOUT":
      return "PAYOUT";
    case "ANNOUNCEMENT":
      return "ANNOUNCEMENT";
    case "SYSTEM":
    case "REMINDER":
    default:
      return "SYSTEM";
  }
}

function deriveTitle(type: string): string {
  switch (type) {
    case "PAYMENT":
      return "Payment Update";
    case "PAYOUT":
      return "Payout Update";
    case "ANNOUNCEMENT":
      return "Group Announcement";
    case "REMINDER":
      return "Payment Reminder";
    case "SYSTEM":
    default:
      return "System Notice";
  }
}

export function mapNotificationDtoToItem(
  dto: NotificationDTO,
): NotificationItem {
  const category = mapCategory(dto.notificationType);
  const isInviteNotification =
    dto.notificationType === "SYSTEM" &&
    dto.description.toLowerCase().includes("invited to join");
  const title = isInviteNotification
    ? "Group Invitation"
    : deriveTitle(dto.notificationType);
  const createdAtFormatted = formatRelativeDate(dto.createdAt);

  return {
    id: dto.id,
    title,
    message: dto.description,
    category,
    createdAt: createdAtFormatted,
    isRead: dto.isRead,
    actionUrl: isInviteNotification
      ? "/invites"
      : dto.groupId
        ? `/group/${dto.groupId}`
        : undefined,
    actionLabel: isInviteNotification
      ? "View Invite"
      : dto.groupId
        ? "View Group"
        : undefined,
  };
}
