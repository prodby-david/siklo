import { z } from "zod";

export const NOTIFICATION_TYPES = [
  "PAYMENT",
  "PAYOUT",
  "REMINDER",
  "ANNOUNCEMENT",
  "SYSTEM",
] as const;

export const notificationTypeSchema = z.enum(NOTIFICATION_TYPES);

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
