"use client";

import { useState, type ReactNode } from "react";
import {
  AlertCircle,
  Clock,
  FileImage,
  HandCoins,
  ShieldCheck,
} from "lucide-react";
import { PayoutCelebrationAccent } from "@/shared/components/delight";
import ReceiptImagePreviewModal from "@/features/payments/components/modals/ReceiptImagePreviewModal";
import type { TurnPaymentStatusPanelProps } from "@/features/groups/types/showcase.types";

export default function TurnPaymentStatusPanel({
  selectedTurn,
  selectedMemberName,
  currentTurn,
  contributionAmount,
  poolTotal,
  hasStarted,
  hasSelectedMembership,
  isSelectedMemberOrganizer,
  isSelectedTurnReceived,
  isSelectedTurnDisbursed,
  isSelectedPaid,
  isSelectedPending,
  isSelectedRejected,
  isOrganizerSelfAttested,
  daysOverdue = 0,
  accruedPenalty = 0,
  paidPenalty = 0,
  disbursementReferenceNumber,
  disbursementProofUrl,
  receiptNotes,
}: TurnPaymentStatusPanelProps) {
  const [isProofPreviewOpen, setIsProofPreviewOpen] = useState(false);

  if (!hasStarted) return null;

  const disbursementDetails =
    disbursementReferenceNumber || disbursementProofUrl || receiptNotes ? (
      <div className="space-y-1.5 pt-1 text-xs">
        {disbursementReferenceNumber && (
          <div className="rounded-sm border border-neutral-border bg-card/80 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-foreground siklo-tabular">
            Ref: {disbursementReferenceNumber}
          </div>
        )}
        {receiptNotes && (
          <p className="text-xs leading-relaxed text-foreground/85">
            Note: {receiptNotes}
          </p>
        )}
        {disbursementProofUrl && (
          <button
            type="button"
            onClick={() => setIsProofPreviewOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-neutral-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-accent hover:text-brand-accent"
          >
            <FileImage className="h-3.5 w-3.5 text-neutral-subtext" />
            <span>View Disbursement Proof</span>
          </button>
        )}
      </div>
    ) : null;

  const previewModal = (
    <ReceiptImagePreviewModal
      isOpen={isProofPreviewOpen}
      onClose={() => setIsProofPreviewOpen(false)}
      imageUrl={disbursementProofUrl ?? null}
      title={`Turn #${selectedTurn} Disbursement Proof`}
    />
  );

  if (isSelectedTurnReceived) {
    return (
      <div className="space-y-2.5">
        <PayoutCelebrationAccent
          surface="success"
          compact
          title={
            isSelectedMemberOrganizer
              ? `Turn #${selectedTurn} Payout Self-Confirmed`
              : `Turn #${selectedTurn} Payout Received`
          }
          badge={`₱${poolTotal.toLocaleString()}`}
          description={
            isSelectedMemberOrganizer
              ? "Organizer self-confirmed receipt and sealed this turn on the ledger."
              : `${selectedMemberName} confirmed receipt. Turn sealed on the circle ledger.`
          }
        />
        {disbursementDetails && (
          <div className="rounded-sm border border-success/20 bg-success-bg/50 p-3">
            {disbursementDetails}
          </div>
        )}
        {previewModal}
      </div>
    );
  }

  let contributionStatus: ReactNode = null;

  if (isSelectedPaid) {
    contributionStatus = (
      <div className="space-y-1 rounded-sm border border-success/20 bg-success-bg/70 p-3.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
          <span className="text-xs font-bold text-success">
            {isOrganizerSelfAttested
              ? `Turn #${currentTurn} Contribution Self-Declared`
              : `Turn #${currentTurn} Contribution Verified`}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-foreground/85 siklo-tabular">
          {isOrganizerSelfAttested
            ? `Organizer recorded ₱${contributionAmount.toLocaleString()} (self-declared).`
            : `₱${contributionAmount.toLocaleString()}${
                paidPenalty > 0
                  ? ` + ₱${paidPenalty.toLocaleString()} penalty`
                  : ""
              } confirmed on ledger.`}
        </p>
      </div>
    );
  } else if (isSelectedPending) {
    contributionStatus = (
      <div className="space-y-1 rounded-sm border border-warning/25 bg-warning-bg/75 p-3.5">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-warning" />
          <span className="text-xs font-bold text-warning">
            Turn #{currentTurn} Pending Verification
          </span>
        </div>
        <p className="text-xs leading-relaxed text-foreground/85">
          Proof submitted. Awaiting organizer approval.
        </p>
      </div>
    );
  } else if (isSelectedRejected) {
    contributionStatus = (
      <div className="space-y-1 rounded-sm border border-danger-border/80 bg-danger-bg/85 p-3.5">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-danger" />
          <span className="text-xs font-bold text-danger">
            Turn #{currentTurn} Proof Rejected
          </span>
        </div>
        <p className="text-xs leading-relaxed text-foreground/85">
          Review the reason in Payment History and re-submit.
        </p>
      </div>
    );
  } else if (hasSelectedMembership && daysOverdue > 0 && accruedPenalty > 0) {
    contributionStatus = (
      <div className="space-y-1 rounded-sm border border-warning/30 bg-warning-bg/80 p-3.5">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-warning" />
          <span className="text-xs font-bold text-warning siklo-tabular">
            Turn #{currentTurn} Overdue ({daysOverdue}d)
          </span>
        </div>
        <p className="text-xs leading-relaxed text-foreground/85 siklo-tabular">
          ₱{contributionAmount.toLocaleString()} + ₱{accruedPenalty.toLocaleString()} penalty (Total Due: ₱
          {(contributionAmount + accruedPenalty).toLocaleString()}).
        </p>
      </div>
    );
  } else if (hasSelectedMembership) {
    contributionStatus = (
      <div className="space-y-1 rounded-sm border border-neutral-border/80 bg-surface-sunken/55 p-3.5">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-neutral-subtext" />
          <span className="text-xs font-semibold text-foreground">
            Turn #{currentTurn} Unpaid
          </span>
        </div>
        <p className="text-xs leading-relaxed text-neutral-subtext siklo-tabular">
          ₱{contributionAmount.toLocaleString()} due for the active turn.
        </p>
      </div>
    );
  }

  if (!isSelectedTurnDisbursed && !contributionStatus) {
    return null;
  }

  return (
    <div className="space-y-2.5">
      {isSelectedTurnDisbursed && (
        <div className="space-y-1.5 rounded-sm border border-winner-payout/20 bg-winner-payout-bg/75 p-3.5">
          <div className="flex items-center gap-2">
            <HandCoins className="h-4 w-4 shrink-0 text-winner-payout" />
            <span className="text-xs font-bold text-winner-payout">
              Turn #{selectedTurn} Payout Disbursed
            </span>
          </div>
          <p className="text-xs leading-relaxed text-foreground/85">
            {isSelectedMemberOrganizer
              ? "Released to organizer. Awaiting self-confirmation."
              : "Released by organizer. Awaiting beneficiary confirmation."}
          </p>
          {disbursementDetails}
        </div>
      )}

      {contributionStatus}
      {previewModal}
    </div>
  );
}
