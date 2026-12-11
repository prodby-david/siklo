"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { NotificationLoadMoreProps } from "../types/notification.types";

export default function NotificationLoadMore({
  totalCount,
  visibleCount,
  isExpanded,
  onToggleExpand,
}: NotificationLoadMoreProps) {
  if (totalCount <= 4) return null;

  const remaining = totalCount - visibleCount;

  return (
    <div className="pt-2 pb-1">
      <button
        type="button"
        onClick={onToggleExpand}
        className="w-full py-2.5 px-4 rounded-sm bg-surface-sunken hover:border-neutral-border-strong border border-neutral-border text-foreground text-xs font-semibold transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
      >
        {isExpanded ? (
          <>
            <span>Show Less</span>
            <ChevronUp className="w-4 h-4 text-brand-accent" />
          </>
        ) : (
          <>
            <span>Show More ({remaining} remaining)</span>
            <ChevronDown className="w-4 h-4 text-brand-accent" />
          </>
        )}
      </button>
    </div>
  );
}
