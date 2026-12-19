"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  CheckCircle2,
  Award,
} from "lucide-react";
import formatDate from "@/shared/utils/formatDate";
import { EmptyCycleMotif } from "@/shared/components/delight";
import { RotationAgendaListProps } from "../../types/dashboard.types";

export default function RotationAgendaList({
  agenda,
}: RotationAgendaListProps) {
  return (
    <div className="border border-neutral-border rounded-sm bg-card overflow-hidden">
      <div className="flex items-start justify-between border-b border-neutral-border px-5 sm:px-6 py-4 gap-3">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm sm:text-base font-bold tracking-tight text-foreground">
            My Rotation Agenda
          </h3>
          <p className="text-xs text-neutral-subtext text-pretty">
            Your next due contributions and scheduled payout turns across active circles.
          </p>
        </div>

        <span className="text-xs font-semibold text-neutral-subtext bg-surface-sunken px-2.5 py-0.5 rounded-sm siklo-tabular shrink-0">
          {agenda.length} Active {agenda.length === 1 ? "Turn" : "Turns"}
        </span>
      </div>

      {agenda.length === 0 ? (
        <div className="p-8 text-center flex flex-col items-center justify-center gap-2.5">
          <EmptyCycleMotif variant="circle" size="sm" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-foreground">
              No Active Rotations Scheduled
            </p>
            <p className="text-xs text-neutral-subtext max-w-xs leading-relaxed text-pretty">
              Join or start a paluwagan circle to see upcoming dues and payout turns.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-neutral-border">
          {agenda.map((item) => {
            const isPayout = item.type === "PAYOUT_SCHEDULED";
            const formattedDate = item.targetDate
              ? formatDate(item.targetDate)
              : "Upcoming";

            return (
              <Link
                key={item.id}
                href={`/group/${item.groupId}`}
                className={`group px-5 sm:px-6 py-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isPayout
                    ? "bg-brand-accent-soft/45 hover:bg-brand-accent-soft/70 dark:bg-brand-accent/10 dark:hover:bg-brand-accent/15"
                    : "hover:bg-neutral-table-stripe/50"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-bold text-foreground group-hover:text-brand-accent transition-colors truncate">
                      {item.groupName}
                    </span>
                    <span className="h-3 w-px bg-neutral-border" aria-hidden="true" />
                    <span className="text-xs font-medium text-neutral-subtext siklo-tabular">
                      Turn #{item.turnNumber} of {item.maxMembers}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-subtext flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-sm font-bold tracking-[-0.015em] siklo-metric ${
                        isPayout
                          ? "text-winner-payout"
                          : "text-foreground"
                      }`}
                    >
                      ₱{item.amount.toLocaleString()}
                    </span>
                    <span className="siklo-tabular">/ {isPayout ? "Payout" : "Due"} {formattedDate}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                  {item.status === "PAID" ? (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-success-bg/75 px-2.5 py-1 text-xs font-semibold text-success">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                    </span>
                  ) : item.status === "AWAITING_REVIEW" ? (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-brand-accent-soft px-2.5 py-1 text-xs font-semibold text-brand-accent">
                      <Clock className="w-3.5 h-3.5" /> Awaiting Review
                    </span>
                  ) : isPayout ? (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-brand-accent-soft px-2.5 py-1 text-xs font-semibold text-brand-accent">
                      <Award className="w-3.5 h-3.5" /> Recipient Turn
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-warning-bg/75 px-2.5 py-1 text-xs font-semibold text-warning">
                      <Clock className="w-3.5 h-3.5" /> Open for Payment
                    </span>
                  )}

                  <ArrowRight className="w-4 h-4 text-neutral-subtext group-hover:text-brand-accent group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
