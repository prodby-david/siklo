"use client";

import DashboardSidebar from "@/features/dashboard/components/sidebar/DashboardSidebar";
import DashboardMobileHeader from "@/features/dashboard/components/sidebar/DashboardMobileHeader";
import { SidebarProvider } from "@/features/dashboard/components/sidebar/SidebarContext";
import { useNotificationSocket } from "@/features/notifications/hooks/useNotificationSocket";
import { RouteTransition } from "@/shared/motion";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background min-h-screen flex flex-col font-sans">
      <DashboardMobileHeader />
      <div className="flex flex-1 w-full">
        <DashboardSidebar />
        <div className="min-w-0 flex-1 min-h-screen w-full pl-0 md:pl-64 transition-[padding] duration-200">
          <RouteTransition scope="workspace">{children}</RouteTransition>
        </div>
      </div>
    </div>
  );
}

export default function DashboardClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useNotificationSocket();

  return (
    <SidebarProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SidebarProvider>
  );
}
