"use client";

import Link from "next/link";
import {
  Crown,
  ArrowRight,
} from "lucide-react";
import type { OrganizerActionCenterProps } from "../../types/dashboard.types";

export default function OrganizerActionCenter({
  tasks,
}: OrganizerActionCenterProps) {
  if (!tasks || tasks.length === 0) return null;

  return (
    <section className="w-full rounded-sm border border-neutral-border bg-card overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-neutral-border bg-brand-accent-soft/55 px-5 py-3.5">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <Crown className="w-4 h-4 text-brand-accent shrink-0" />
            <h2 className="text-sm sm:text-base font-bold tracking-tight text-foreground truncate">
              Organizer Command Center
            </h2>
          </div>
          <p className="text-xs text-neutral-subtext text-pretty">
            Pending proofs, payouts, and rosters waiting on your action.
          </p>
        </div>

        <span className="inline-flex items-center rounded-sm border border-neutral-border bg-card text-foreground px-2.5 py-0.5 text-xs font-semibold siklo-tabular shrink-0">
          {tasks.length} pending
        </span>
      </div>

      <div className="divide-y divide-neutral-border">
        {tasks.map((task) => {
          const isVerify = task.type === "VERIFY_PAYMENTS";
          const isDisburse = task.type === "DISBURSE_PAYOUT";

          const statusPill = isVerify
            ? "bg-warning-bg/75 text-warning"
            : isDisburse
              ? "bg-brand-accent-soft text-brand-accent"
              : "bg-success-bg/75 text-success";

          const statusLabel = isVerify
            ? "Verification needed"
            : isDisburse
              ? "Ready to disburse"
              : "Roster complete";

          return (
            <div
              key={task.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-neutral-table-stripe/50 transition-colors"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-semibold ${statusPill}`}
                  >
                    {statusLabel}
                  </span>
                  <h3 className="text-sm font-bold text-foreground truncate">
                    {task.groupName}
                  </h3>
                </div>

                <p className="text-[13px] text-neutral-subtext leading-relaxed text-pretty">
                  {isVerify && (
                    <>
                      <span className="siklo-metric font-semibold text-foreground">{task.count}</span> payment proof{(task.count || 0) > 1 ? "s" : ""}{" "}
                      awaiting verification
                      {task.amount ? (
                        <> (<span className="siklo-metric font-semibold text-foreground">₱{task.amount.toLocaleString()}</span>)</>
                      ) : ""}.
                    </>
                  )}
                  {isDisburse && (
                    <>
                      Turn <span className="siklo-tabular font-semibold text-foreground">#{task.turnNumber}</span> pooled sum of{" "}
                      <span className="siklo-metric font-semibold text-foreground">₱{task.amount?.toLocaleString()}</span> ready for{" "}
                      <span className="font-semibold text-foreground">{task.recipientName}</span>.
                    </>
                  )}
                  {!isVerify && !isDisburse && (
                    <>
                      All <span className="siklo-tabular font-semibold text-foreground">{task.count}</span> slots filled. Group is ready to start Cycle #1.
                    </>
                  )}
                </p>
              </div>

              <Link
                href={task.actionUrl}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-sm text-xs font-semibold bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover transition-colors shrink-0 self-stretch sm:self-auto"
              >
                <span>{task.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
