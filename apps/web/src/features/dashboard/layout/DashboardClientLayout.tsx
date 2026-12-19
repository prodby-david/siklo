"use client";

import DashboardSidebar from "@/features/dashboard/components/sidebar/DashboardSidebar";
import DashboardMobileHeader from "@/features/dashboard/components/sidebar/DashboardMobileHeader";
import {
  SidebarProvider,
  useSidebarContext,
} from "@/features/dashboard/components/sidebar/SidebarContext";
import NotificationSheet from "@/features/notifications/components/NotificationSheet";
import { useNotificationSocket } from "@/features/notifications/hooks/useNotificationSocket";
import { RouteTransition } from "@/shared/motion";
import { SocketProvider } from "@/shared/providers/SocketProvider";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  useNotificationSocket();
  const { isNotificationOpen, closeNotifications } = useSidebarContext();

  return (
    <div className="bg-background min-h-screen flex flex-col font-sans">
      <DashboardMobileHeader />
      <div className="flex flex-1 w-full">
        <DashboardSidebar />
        <div className="min-w-0 flex-1 min-h-screen w-full pl-0 md:pl-64 transition-[padding] duration-200">
          <RouteTransition scope="workspace">{children}</RouteTransition>
        </div>
      </div>
      <NotificationSheet
        isOpen={isNotificationOpen}
        onClose={closeNotifications}
      />
    </div>
  );
}

export default function DashboardClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SocketProvider>
      <SidebarProvider>
        <DashboardLayoutContent>{children}</DashboardLayoutContent>
      </SidebarProvider>
    </SocketProvider>
  );
}
