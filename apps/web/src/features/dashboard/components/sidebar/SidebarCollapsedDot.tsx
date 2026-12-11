import { SidebarCollapsedDotProps } from "../../types/sidebar.types";

export default function SidebarCollapsedDot({
  unreadCount,
}: SidebarCollapsedDotProps) {
  if (unreadCount <= 0) return null;

  return (
    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-sm bg-brand-accent text-brand-accent-foreground text-[9px] font-extrabold tabular-nums flex items-center justify-center border border-background">
      {unreadCount > 9 ? "9+" : unreadCount}
    </span>
  );
}
