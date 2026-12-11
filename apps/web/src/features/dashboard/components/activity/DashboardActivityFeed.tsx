"use client";

import Link from "next/link";
import {
  Megaphone,
  CreditCard,
  RotateCw,
  Users,
  ArrowRight,
} from "lucide-react";
import { EmptyCycleMotif } from "@/shared/components/delight";
import { formatDateTime12h } from "@/shared/utils/formatDate";
import { DashboardActivityFeedProps } from "../../types/dashboard.types";

export default function DashboardActivityFeed({
  activities,
}: DashboardActivityFeedProps) {
  return (
    <div className="border border-neutral-border rounded-sm bg-card overflow-hidden">
      <div className="flex items-start justify-between border-b border-neutral-border px-5 py-4 gap-3">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm font-bold tracking-tight text-foreground">
            Recent Activity
          </h3>
          <p className="text-xs text-neutral-subtext text-pretty">
            Latest verified payments, notices, and turn updates from your circles.
          </p>
        </div>

        <Link
          href="/group"
          className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-subtext hover:text-brand-accent transition-colors cursor-pointer shrink-0"
        >
          <span>View Groups</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="py-9 px-5 text-center flex flex-col items-center justify-center gap-2.5">
          <EmptyCycleMotif variant="ledger" size="sm" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-foreground">No Recent Activity</p>
            <p className="text-xs text-neutral-subtext max-w-xs leading-relaxed text-pretty">
              Updates appear here as members pay and turns complete.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-neutral-border">
          {activities.slice(0, 4).map((act) => {
            const isPayment = act.type === "PAYMENT";
            const isAnnouncement = act.type === "ANNOUNCEMENT";
            const isJoin = act.type === "JOIN";

            const Icon = isAnnouncement
              ? Megaphone
              : isPayment
                ? CreditCard
                : isJoin
                  ? Users
                  : RotateCw;

            const badgeStyle = isPayment
              ? "bg-success-bg/70 text-success"
              : isAnnouncement
                ? "bg-warning-bg/75 text-warning"
                : isJoin
                  ? "bg-brand-accent-soft/80 text-brand-accent"
                  : "bg-surface-sunken text-neutral-subtext";

            const typeLabel = isPayment
              ? "Payment"
              : isAnnouncement
                ? "Notice"
                : isJoin
                  ? "Member"
                  : "Rotation";

            return (
              <Link
                key={act.id}
                href={`/group/${act.groupId}`}
                className="group block px-5 py-3.5 hover:bg-neutral-table-stripe/45 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-semibold shrink-0 ${badgeStyle}`}
                    >
                      <Icon className="w-3 h-3 shrink-0" />
                      {typeLabel}
                    </span>
                    <span className="text-xs font-bold text-foreground truncate group-hover:text-brand-accent transition-colors">
                      {act.groupName}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-neutral-subtext shrink-0 siklo-tabular">
                    {formatDateTime12h(act.date)}
                  </span>
                </div>

                <p className="text-[13px] text-neutral-subtext leading-relaxed text-pretty capitalize">
                  {act.text.toLowerCase()}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
