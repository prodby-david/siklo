"use client";

import Image from "next/image";
import { NotificationEmptyStateProps } from "../types/notification.types";

export default function NotificationEmptyState({ filter }: NotificationEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center my-auto min-h-[280px]">
      <div className="mb-4">
        <Image
          src="/images/siklo-waving.png"
          alt="Siklo Mascot"
          width={132}
          height={132}
          priority
          className="mx-auto"
        />
      </div>
      <h4 className="text-base siklo-display text-foreground">You&apos;re all caught up</h4>
      <p className="text-xs text-neutral-subtext mt-1.5 max-w-xs leading-relaxed">
        {filter === "UNREAD"
          ? "No unread notifications right now."
          : "No active notifications yet."}
      </p>
    </div>
  );
}
