"use client";

import { useState } from "react";
import { AlertCircle, CreditCard } from "lucide-react";
import PaymentSubmissionModal from "@/features/payments/components/modals/PaymentSubmissionModal";
import type { SubmitContributionActionProps } from "@/features/groups/types/showcase.types";

export default function SubmitContributionAction({
  currentRound,
  group,
  contributionAmount,
  currentUserId,
  calculatedPayoutDate,
  isSelectedRejected,
  hasCurrentMemberPaidOrganizerFee,
  accruedPenalty = 0,
}: SubmitContributionActionProps) {
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);

  if (!currentRound) {
    return (
      <div className="flex w-full items-center justify-center gap-2 rounded-sm border border-danger-border bg-danger-bg px-3 py-3 text-center text-xs font-bold text-danger">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>
          Current contribution round is unavailable. Please refresh the group.
        </span>
      </div>
    );
  }

  return (
    <>
      {isSelectedRejected && (
        <div className="mb-2.5 flex items-center gap-2 rounded-sm border border-danger-border bg-danger-bg p-3 text-xs font-bold text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Previous payment was rejected. Please re-submit valid proof.
          </span>
        </div>
      )}
      <button
        type="button"
        onClick={() => setIsPayModalOpen(true)}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-accent px-4 text-sm font-extrabold text-brand-accent-foreground shadow-accent siklo-tabular transition-colors hover:bg-brand-accent-hover active:scale-98"
      >
        <CreditCard className="h-4 w-4 shrink-0" />
        <span>
          {isSelectedRejected
            ? "Re-submit Contribution"
            : accruedPenalty > 0
              ? `Pay Contribution (₱${(contributionAmount + accruedPenalty).toLocaleString()} incl. penalty)`
              : `Pay Contribution (₱${contributionAmount.toLocaleString()})`}
        </span>
      </button>

      {isPayModalOpen && (
        <PaymentSubmissionModal
          isOpen={isPayModalOpen}
          onClose={() => setIsPayModalOpen(false)}
          roundId={currentRound.id}
          baseAmount={contributionAmount}
          organizerFeeAmount={group.organizerFeeAmount}
          isOrganizer={currentUserId === group.organizerId}
          hasAlreadyPaidOrganizerFee={hasCurrentMemberPaidOrganizerFee}
          targetDueDate={currentRound.targetDate || calculatedPayoutDate}
          gracePeriodDays={group.gracePeriodDays ?? 0}
          latePenaltyRate={group.latePenaltyAmount ?? 0}
          allowedMethods={
            group.allowedPaymentMethods || [
              "E_WALLET",
              "BANK_TRANSFER",
              "CASH",
            ]
          }
          organizerPaymentDetails={group.paymentDetails}
          overrideLateFee={accruedPenalty}
        />
      )}
    </>
  );
}
