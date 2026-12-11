import { CreditCard, TrendingUp, Megaphone, ShieldAlert, LucideIcon } from "lucide-react";
import { NotificationCategory } from "../types/notification.types";

export interface CategoryConfig {
  icon: LucideIcon;
  iconBg: string;
}

export function getCategoryConfig(category: NotificationCategory): CategoryConfig {
  switch (category) {
    case "PAYMENT":
      return {
        icon: CreditCard,
        iconBg: "bg-warning-bg/75 text-warning",
      };
    case "PAYOUT":
      return {
        icon: TrendingUp,
        iconBg: "bg-success-bg/75 text-success",
      };
    case "ANNOUNCEMENT":
      return {
        icon: Megaphone,
        iconBg: "bg-brand-accent-soft text-brand-accent",
      };
    default:
      return {
        icon: ShieldAlert,
        iconBg: "bg-surface-sunken text-neutral-subtext",
      };
  }
}
