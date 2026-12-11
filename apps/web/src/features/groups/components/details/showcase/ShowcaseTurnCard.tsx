"use client";

import formatDate from "@/shared/utils/formatDate";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  HandCoins,
} from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import { ShowcaseTurnCardProps } from "@/features/groups/types/showcase.types";
import UserAvatar from "@/shared/components/avatar/UserAvatar";

export default function ShowcaseTurnCard({
  position,
  membership,
  isSelected,
  isReceived = false,
  isDisbursed = false,
  isReadyForPayout = false,
  isCurrent = false,
  isCycleDone = false,
  hasStarted = false,
  activeCollectionTurn,
  memberPaymentStatus,
  calculatedDate,
  onSelect,
  organizerId,
}: ShowcaseTurnCardProps) {
  const isOrganizerSlot =
    membership && organizerId && membership.userId === organizerId;
  const isCurrentActive = Boolean(hasStarted && !isCycleDone && isCurrent);
  const memberName = membership?.user?.name;
  const avatarUrl = membership?.user?.avatarUrl;

  const secondaryTurnNote =
    hasStarted &&
    !isCycleDone &&
    isReceived &&
    activeCollectionTurn &&
    memberPaymentStatus &&
    memberPaymentStatus !== "UNPAID"
      ? memberPaymentStatus === "PAID"
        ? `Turn #${activeCollectionTurn} Paid`
        : memberPaymentStatus === "PENDING"
          ? `Turn #${activeCollectionTurn} Pending`
          : `Turn #${activeCollectionTurn} Rejected`
      : null;

  return (
    <button
      type="button"
      onClick={() => onSelect(position)}
      className={`relative flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-sm border p-3 text-left transition-[colors,transform] duration-150 active:scale-[0.99] ${
        isSelected
          ? "border-transparent bg-card"
          : isCurrentActive
            ? "border-brand-accent/40 bg-card hover:border-brand-accent"
            : "border-neutral-border/75 bg-card hover:border-neutral-border-strong"
      }`}
    >
      {isSelected && (
        <MotionTabIndicator
          layoutId="turn-queue-selected-highlight"
          className="pointer-events-none absolute inset-0 rounded-sm border border-brand-accent ring-1 ring-brand-accent/35"
        />
      )}
      <div className="relative z-10 flex min-w-0 items-center gap-2.5">
        {membership ? (
          <UserAvatar
            src={avatarUrl}
            name={memberName}
            seed={membership.userId || memberName}
            size="md"
            className={`border ${
              isCurrentActive
                ? "border-brand-accent ring-1 ring-brand-accent/40"
                : isReceived
                  ? "border-success/40"
                  : isDisbursed
                    ? "border-winner-payout/40"
                    : isReadyForPayout
                      ? "border-warning/40"
                      : isOrganizerSlot && !hasStarted
                        ? "border-brand-gold/40"
                        : "border-neutral-border"
            }`}
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-neutral-border/80 bg-surface-sunken text-xs font-bold text-foreground siklo-tabular">
            <span>#{position}</span>
          </div>
        )}
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-xs font-bold text-foreground">
            <span className="truncate">{memberName || `Slot #${position}`}</span>
            {memberName && (
              <span className="shrink-0 text-[11px] font-medium text-neutral-subtext siklo-tabular">
                #{position}
              </span>
            )}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-neutral-subtext">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 shrink-0 text-neutral-subtext" />
              <span>
                {calculatedDate ? formatDate(calculatedDate) : "Not started"}
              </span>
            </span>
            {secondaryTurnNote && (
              <span
                className={`rounded-sm px-1.5 py-0.25 text-[10px] font-semibold ${
                  memberPaymentStatus === "REJECTED"
                    ? "bg-danger-bg text-danger"
                    : memberPaymentStatus === "PENDING"
                      ? "bg-warning-bg text-warning"
                      : "bg-brand-accent-soft text-brand-accent"
                }`}
              >
                {secondaryTurnNote}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-1.5">
        {isReceived ? (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-success">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Received
          </span>
        ) : isDisbursed ? (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-winner-payout">
            <HandCoins className="h-3.5 w-3.5 text-winner-payout" /> Disbursed
          </span>
        ) : isReadyForPayout ? (
          <span className="flex items-center gap-1 rounded-sm bg-warning-bg px-2 py-0.5 text-[10px] font-bold text-warning">
            <Clock className="h-3 w-3" /> Ready for Payout
          </span>
        ) : hasStarted && !isCycleDone && memberPaymentStatus === "REJECTED" ? (
          <span className="flex items-center gap-1 rounded-sm bg-danger-bg px-2 py-0.5 text-[10px] font-bold text-danger">
            <AlertCircle className="h-3 w-3" /> Rejected
          </span>
        ) : hasStarted && !isCycleDone && memberPaymentStatus === "PENDING" ? (
          <span className="flex items-center gap-1 rounded-sm bg-warning-bg px-2 py-0.5 text-[10px] font-bold text-warning">
            <Clock className="h-3 w-3" /> Pending Review
          </span>
        ) : hasStarted && !isCycleDone && memberPaymentStatus === "PAID" ? (
          <span className="flex items-center gap-1 rounded-sm bg-brand-accent-soft px-2 py-0.5 text-[10px] font-bold text-brand-accent">
            <CheckCircle2 className="h-3 w-3" /> Already Paid
          </span>
        ) : isCurrentActive ? (
          <span className="flex items-center gap-1 rounded-sm bg-brand-accent-soft px-2.5 py-0.5 text-[10px] font-bold text-brand-accent">
            <Award className="h-3 w-3" /> Collecting Now
          </span>
        ) : isOrganizerSlot && !hasStarted ? (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-brand-gold">
            <Crown className="h-3 w-3 text-brand-gold" /> Organizer
          </span>
        ) : membership ? (
          <span className="text-[11px] font-medium text-neutral-subtext">
            {hasStarted && !isCycleDone ? "Unpaid" : "Upcoming"}
          </span>
        ) : (
          <span className="rounded-sm bg-brand-accent-soft/80 px-2.5 py-0.5 text-[10px] font-semibold text-brand-accent">
            Available
          </span>
        )}
        <ChevronRight
          className={`h-4 w-4 transition-transform duration-150 ${
            isSelected
              ? "translate-x-0.5 text-brand-accent"
              : "text-neutral-subtext/50"
          }`}
        />
      </div>
    </button>
  );
}
