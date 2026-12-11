import { motion, AnimatePresence } from "framer-motion";
import { LogOut, X } from "lucide-react";
import {
  sikloBackdropVariants,
  sikloDrawerLeftVariants,
} from "@/shared/motion";
import { SidebarMobileDrawerProps } from "../../types/sidebar.types";
import { SIDEBAR_SECTIONS } from "../../constants/sidebar.constants";
import SidebarBrandHeader from "./SidebarBrandHeader";
import SidebarNavItem from "./SidebarNavItem";
import SidebarUserProfile from "./SidebarUserProfile";
import ThemeToggle from "@/shared/components/theme/ThemeToggle";

export default function SidebarMobileDrawer({
  isOpen,
  pathname,
  unreadCount,
  onClose,
  onOpenNotifications,
  onSignOut,
}: SidebarMobileDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <motion.div
            variants={sikloBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-black/50"
          />

          <motion.aside
            variants={sikloDrawerLeftVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-72 max-w-[85vw] h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border p-4 flex flex-col justify-between shadow-xl overflow-y-auto no-scrollbar select-none"
          >
            <div className="flex flex-col min-h-0 flex-1">
              <SidebarBrandHeader
                onNavigate={onClose}
                action={
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-sm flex items-center justify-center text-neutral-subtext hover:text-sidebar-accent-foreground hover:bg-sidebar-accent transition-colors cursor-pointer shrink-0"
                    aria-label="Close menu drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                }
              />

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
                          isNotificationOpen={false}
                          onOpenNotifications={onOpenNotifications}
                          onNavigate={onClose}
                          indicatorId="sidebar-nav-mobile"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3.5 border-t border-sidebar-border space-y-2 shrink-0">
              <ThemeToggle variant="segmented" />
              <SidebarUserProfile onNavigate={onClose} />
              <button
                type="button"
                onClick={onSignOut}
                className="group w-full min-h-[38px] cursor-pointer flex items-center justify-center gap-2 rounded-sm px-3 py-2 text-xs font-medium text-neutral-subtext transition-colors duration-150 border border-sidebar-border/80 bg-transparent hover:bg-danger-bg/80 hover:text-danger hover:border-danger-border"
              >
                <LogOut className="h-3.5 w-3.5 text-neutral-subtext transition-colors group-hover:text-danger group-hover:-translate-x-0.5" />
                <span>Sign out</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
