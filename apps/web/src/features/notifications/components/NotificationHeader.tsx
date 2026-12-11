"use client";

import { X } from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import { NotificationHeaderProps } from "../types/notification.types";
import { NOTIFICATION_FILTERS } from "../constants/notification.constants";

export default function NotificationHeader({
  unreadCount,
  filter,
  setFilter,
  onMarkAllAsRead,
  onClose,
}: NotificationHeaderProps) {
  return (
    <div className="flex flex-col gap-3.5 p-5 sm:p-6 border-b border-neutral-border bg-card sticky top-0 z-20">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-base sm:text-lg siklo-display text-foreground">
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="rounded-sm bg-brand-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-accent-foreground siklo-tabular shrink-0">
              {unreadCount} New
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {unreadCount > 0 && onMarkAllAsRead && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="cursor-pointer rounded-sm px-2.5 py-1.5 text-[11px] font-semibold text-brand-accent transition-colors hover:bg-brand-accent-soft"
            >
              Mark all read
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-sm flex items-center justify-center text-neutral-subtext hover:text-foreground bg-surface-sunken transition-colors cursor-pointer"
            aria-label="Close notifications drawer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {NOTIFICATION_FILTERS.map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`relative px-3 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                isActive
                  ? "text-primary-foreground"
                  : "bg-surface-sunken/75 text-neutral-subtext hover:text-foreground hover:bg-surface-sunken"
              }`}
            >
              {isActive && (
                <MotionTabIndicator
                  layoutId="notification-filter-pill"
                  className="pointer-events-none absolute inset-0 rounded-sm bg-brand-primary"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
