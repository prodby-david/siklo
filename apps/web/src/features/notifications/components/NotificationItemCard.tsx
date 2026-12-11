"use client";

import Link from "next/link";
import { Check, Trash2 } from "lucide-react";
import { NotificationItemCardProps } from "../types/notification.types";
import { getCategoryConfig } from "../utils/notification.helper";

export default function NotificationItemCard({
  item,
  onMarkAsRead,
  onDelete,
  onCloseDrawer,
}: NotificationItemCardProps) {
  const { icon: Icon, iconBg } = getCategoryConfig(item.category);

  return (
    <div
      className={`group relative flex items-start gap-3.5 p-4 rounded-sm border transition-colors duration-150 ${
        item.isRead
          ? "bg-card border-neutral-border hover:border-neutral-border-strong"
          : "border-brand-accent/30 bg-brand-accent-soft/55"
      }`}
    >
      {!item.isRead && (
        <span className="absolute top-3.5 right-3.5 rounded-sm bg-brand-accent/15 px-1.5 py-0.5 text-[10px] font-bold text-brand-accent">
          New
        </span>
      )}

      <div
        className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}
      >
        <Icon className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between pr-5">
          <h4
            className={`text-[13px] truncate leading-snug text-foreground ${
              item.isRead ? "font-semibold" : "font-bold"
            }`}
          >
            {item.title}
          </h4>
        </div>

        <p className="text-xs text-neutral-subtext leading-relaxed line-clamp-2 text-pretty">
          {item.message}
        </p>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-neutral-subtext font-medium siklo-tabular">
            {item.createdAt}
          </span>

          <div className="flex items-center gap-1">
            {item.actionUrl && (
              <Link
                href={item.actionUrl}
                onClick={onCloseDrawer}
                className="text-[11px] font-bold text-brand-accent hover:text-brand-accent-hover px-2 py-0.5 rounded-sm hover:bg-brand-accent/10 transition-colors mr-1"
              >
                {item.actionLabel || "View"}
              </Link>
            )}

            {!item.isRead && (
              <button
                type="button"
                onClick={() => onMarkAsRead(item.id)}
                className="p-1.5 rounded-sm hover:bg-card text-neutral-subtext hover:text-brand-accent transition-colors cursor-pointer"
                title="Mark as read"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="p-1.5 rounded-sm hover:bg-danger-bg text-neutral-subtext hover:text-danger transition-colors cursor-pointer"
              title="Delete notification"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
