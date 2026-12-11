"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  SIKLO_TRANSITION,
  sikloBackdropVariants,
  sikloSheetRightVariants,
} from "@/shared/motion";
import { useNotifications } from "../hooks/useNotifications";
import NotificationHeader from "./NotificationHeader";
import NotificationItemCard from "./NotificationItemCard";
import NotificationEmptyState from "./NotificationEmptyState";
import NotificationLoadMore from "./NotificationLoadMore";
import { NotificationSheetProps } from "../types/notification.types";

export default function NotificationSheet({
  isOpen,
  onClose,
}: NotificationSheetProps) {
  const {
    notifications,
    filter,
    setFilter,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [isExpanded, setIsExpanded] = useState(false);

  const visibleNotifications = isExpanded
    ? notifications
    : notifications.slice(0, 4);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            variants={sikloBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-black/50"
          />

          <motion.aside
            variants={sikloSheetRightVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-full flex-col overflow-hidden border-l border-neutral-border bg-card shadow-elevated sm:w-[420px]"
          >
            <NotificationHeader
              unreadCount={unreadCount}
              filter={filter}
              setFilter={setFilter}
              onMarkAllAsRead={markAllAsRead}
              onClose={onClose}
            />

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-5 space-y-3">
              {notifications.length === 0 ? (
                <NotificationEmptyState filter={filter} />
              ) : (
                <>
                  <AnimatePresence initial={false}>
                    {visibleNotifications.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 14 }}
                        transition={SIKLO_TRANSITION.fast}
                      >
                        <NotificationItemCard
                          item={item}
                          onMarkAsRead={markAsRead}
                          onDelete={deleteNotification}
                          onCloseDrawer={onClose}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <NotificationLoadMore
                    totalCount={notifications.length}
                    visibleCount={visibleNotifications.length}
                    isExpanded={isExpanded}
                    onToggleExpand={() => setIsExpanded((prev) => !prev)}
                  />
                </>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
