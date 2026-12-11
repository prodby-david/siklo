import { SidebarUnreadBadgeProps } from "../../types/sidebar.types";

export default function SidebarUnreadBadge({
  unreadCount,
  isNotificationOpen,
}: SidebarUnreadBadgeProps) {
  if (unreadCount <= 0) return null;

  return (
    <span
      className={`min-w-[20px] text-center px-1.5 py-0.5 rounded-sm text-[10px] font-extrabold tabular-nums ${
        isNotificationOpen
          ? "bg-brand-accent-foreground text-brand-accent"
          : "bg-brand-accent text-brand-accent-foreground"
      }`}
    >
      {unreadCount}
    </span>
  );
}
