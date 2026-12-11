"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Bell } from "lucide-react";
import { useSidebarContext } from "./SidebarContext";
import { useFetchNotifications } from "@/features/notifications/hooks/useFetchNotifications";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import NotificationSheet from "@/features/notifications/components/NotificationSheet";
import UserAvatar from "@/shared/components/avatar/UserAvatar";

export default function DashboardMobileHeader() {
  const { expandSidebar } = useSidebarContext();
  const { unreadCount } = useFetchNotifications();
  const { data: user } = useGetCurrentName();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const displayName = user?.name || "Member";

  return (
    <>
      <header className="md:hidden sticky top-0 z-20 flex h-[61px] items-center justify-between px-4 bg-sidebar border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={expandSidebar}
            className="w-10 h-10 rounded-sm border border-sidebar-border bg-card flex items-center justify-center text-foreground hover:border-brand-accent/50 transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-foreground" />
          </button>

          <Link href="/dashboard" className="flex items-center cursor-pointer">
            <Image
              src="/images/siklo-logo.svg"
              width={86}
              height={36}
              alt="Siklo"
              priority
              className="h-7 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsNotificationOpen(true)}
            className="relative w-10 h-10 rounded-sm border border-sidebar-border bg-card flex items-center justify-center text-foreground hover:border-brand-accent/50 transition-colors cursor-pointer"
            aria-label="Open notifications"
          >
            <Bell className="w-4.5 h-4.5 text-foreground" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-sm bg-brand-accent text-brand-accent-foreground text-[10px] font-extrabold tabular-nums flex items-center justify-center ring-2 ring-sidebar">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          <Link
            href="/settings"
            className="shrink-0 cursor-pointer rounded-sm"
            aria-label="Profile settings"
          >
            <UserAvatar
              src={user?.avatarUrl}
              name={displayName}
              seed={user?.id || displayName}
              className="h-10 w-10 border border-sidebar-border"
            />
          </Link>
        </div>
      </header>

      <NotificationSheet
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />
    </>
  );
}
