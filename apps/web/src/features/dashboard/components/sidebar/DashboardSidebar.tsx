"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useSignOut } from "@/features/auth/signout/hooks/useSignOut";
import SignOutModal from "@/features/auth/signout/components/SignOutModal";
import ThemeToggle from "@/shared/components/theme/ThemeToggle";
import { useSidebarContext } from "./SidebarContext";
import NotificationSheet from "@/features/notifications/components/NotificationSheet";
import { useFetchNotifications } from "@/features/notifications/hooks/useFetchNotifications";
import { SIDEBAR_SECTIONS } from "../../constants/sidebar.constants";
import SidebarBrandHeader from "./SidebarBrandHeader";
import SidebarNavItem from "./SidebarNavItem";
import SidebarUserProfile from "./SidebarUserProfile";
import SidebarMobileDrawer from "./SidebarMobileDrawer";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { mutateAsync: signOut, isPending: isSigningOut } = useSignOut();
  const { unreadCount } = useFetchNotifications();
  const { isCollapsed, collapseSidebar } = useSidebarContext();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);

  return (
    <>
      <aside className="hidden md:flex flex-col justify-between p-4 border-r border-sidebar-border h-screen fixed inset-y-0 left-0 top-0 shrink-0 bg-sidebar text-sidebar-foreground z-30 select-none w-64">
        <div className="flex flex-col min-h-0 flex-1">
          <SidebarBrandHeader />

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pr-0.5">
            {SIDEBAR_SECTIONS.map((section) => (
              <div key={section.title} className="space-y-1.5">
                <p className="px-3 siklo-label text-neutral-subtext/80">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => (
                    <SidebarNavItem
                      key={item.id}
                      item={item}
                      pathname={pathname}
                      isCollapsed={false}
                      unreadCount={unreadCount}
                      isNotificationOpen={isNotificationOpen}
                      onOpenNotifications={() => setIsNotificationOpen(true)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3.5 border-t border-sidebar-border space-y-2 shrink-0">
          <ThemeToggle variant="segmented" />
          <SidebarUserProfile />
          <button
            type="button"
            onClick={() => setIsSignOutModalOpen(true)}
            title="Sign out"
            className="group flex w-full min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-sm px-3 py-2 text-xs font-medium text-neutral-subtext transition-colors duration-150 border border-sidebar-border/80 bg-transparent hover:bg-danger-bg/80 hover:text-danger hover:border-danger-border"
          >
            <LogOut className="h-3.5 w-3.5 text-neutral-subtext transition-colors group-hover:text-danger group-hover:-translate-x-0.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <SidebarMobileDrawer
        isOpen={!isCollapsed}
        pathname={pathname}
        unreadCount={unreadCount}
        onClose={collapseSidebar}
        onOpenNotifications={() => setIsNotificationOpen(true)}
        onSignOut={() => setIsSignOutModalOpen(true)}
      />

      <NotificationSheet
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />

      <SignOutModal
        isOpen={isSignOutModalOpen}
        onClose={() => setIsSignOutModalOpen(false)}
        onConfirm={async () => {
          await signOut();
          setIsSignOutModalOpen(false);
        }}
        isSigningOut={isSigningOut}
      />
    </>
  );
}
