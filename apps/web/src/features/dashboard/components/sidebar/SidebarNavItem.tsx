"use client";

import Link from "next/link";
import { MotionTabIndicator } from "@/shared/motion";
import { SidebarNavItemProps } from "../../types/sidebar.types";
import SidebarUnreadBadge from "./SidebarUnreadBadge";
import SidebarCollapsedDot from "./SidebarCollapsedDot";

export default function SidebarNavItem({
  item,
  pathname,
  isCollapsed,
  unreadCount,
  isNotificationOpen,
  onOpenNotifications,
  onNavigate,
  indicatorId = "sidebar-nav-desktop",
}: SidebarNavItemProps & { indicatorId?: string }) {
  const IconComponent = item.icon;
  const isNotification = item.id === "notification";
  const isActive =
    !isNotification &&
    (pathname === `/${item.id}` ||
      pathname.startsWith(`/${item.id}/`) ||
      (item.id === "dashboard" && pathname === "/"));

  if (isNotification) {
    return (
      <button
        type="button"
        onClick={() => {
          onOpenNotifications();
          onNavigate?.();
        }}
        title={item.label}
        className={`relative w-full group flex items-center rounded-sm transition-colors duration-150 cursor-pointer ${
          isCollapsed ? "justify-center p-2.5" : "justify-between px-3 py-2.5"
        } ${
          isNotificationOpen
            ? "bg-brand-accent text-brand-accent-foreground font-semibold"
            : "text-neutral-subtext hover:bg-sidebar-accent hover:text-sidebar-accent-foreground font-medium"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <IconComponent
              className={`w-4.5 h-4.5 transition-colors ${
                isNotificationOpen
                  ? "text-brand-accent-foreground"
                  : "text-neutral-subtext group-hover:text-brand-accent"
              }`}
            />
            {isCollapsed && (
              <SidebarCollapsedDot unreadCount={unreadCount} />
            )}
          </div>
          {!isCollapsed && (
            <span className="text-sm">{item.label}</span>
          )}
        </div>
        {!isCollapsed && (
          <SidebarUnreadBadge
            unreadCount={unreadCount}
            isNotificationOpen={isNotificationOpen}
          />
        )}
      </button>
    );
  }

  return (
    <Link
      href={`/${item.id}`}
      onClick={onNavigate}
      title={item.label}
      className={`relative w-full group flex items-center rounded-sm transition-colors duration-150 cursor-pointer ${
        isCollapsed ? "justify-center p-2.5" : "justify-between px-3 py-2.5"
      } ${
        isActive
          ? "text-brand-accent-foreground font-semibold"
          : "text-neutral-subtext hover:bg-sidebar-accent hover:text-sidebar-accent-foreground font-medium"
      }`}
    >
      {isActive && (
        <MotionTabIndicator
          layoutId={indicatorId}
          className="pointer-events-none absolute inset-0 rounded-sm bg-brand-accent"
        />
      )}
      <div className="relative z-10 flex items-center gap-3 min-w-0">
        <IconComponent
          className={`w-4.5 h-4.5 shrink-0 transition-colors ${
            isActive
              ? "text-brand-accent-foreground"
              : "text-neutral-subtext group-hover:text-brand-accent"
          }`}
        />
        {!isCollapsed && (
          <span className="text-sm truncate">{item.label}</span>
        )}
      </div>
      {!isCollapsed && item.badge && (
        <span
          className={`relative z-10 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm border shrink-0 ${
            isActive
              ? "bg-brand-accent-foreground/15 text-brand-accent-foreground border-brand-accent-foreground/20"
              : "bg-brand-gold-soft/80 text-brand-gold border-brand-gold/20"
          }`}
        >
          {item.badge}
        </span>
      )}
    </Link>
  );
}
