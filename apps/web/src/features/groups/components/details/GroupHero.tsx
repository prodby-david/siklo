"use client";

import { useState } from "react";
import { BILLING_CYCLE_LABELS } from "@siklo/shared-schemas";
import { GroupHeroProps } from "../../types/group.types";
import PaymentSubmissionModal from "@/features/payments/components/modals/PaymentSubmissionModal";
import EditGroupModal from "../modals/EditGroupModal";
import GroupHeroCompletedBadge from "./elements/GroupHeroCompletedBadge";
import GroupHeroInviteCodeCard from "./elements/GroupHeroInviteCodeCard";
import GroupHeroWisdomQuoteCard from "./elements/GroupHeroWisdomQuoteCard";
import GroupHeroHeader from "./elements/GroupHeroHeader";
import GroupHeroActions from "./elements/GroupHeroActions";
import { OpticalSurface } from "@/shared/components/overdrive";

export default function GroupHero({
  groupId,
  name,
  description,
  billingCycle,
  inviteCode,
  copied,
  onCopyInviteCode,
  hasStarted,
  isCycleDone = false,
  isOrganizer = false,
  isOrganizerParticipating = true,
  isUserMember = true,
  allowedMethods = ["E_WALLET", "BANK_TRANSFER", "CASH"],
  organizerPaymentDetails,
  contributionAmount = 1000,
  organizerFeeAmount = 0,
  hasAlreadyPaidOrganizerFee = false,
  gracePeriodDays = 0,
  latePenaltyAmount = 0,
  roundId = "",
  maxMembers = 6,
  payoutSequence = "MANUAL",
  isCurrentUserPaid = false,
  isCurrentUserPending = false,
  isCurrentUserRejected = false,
  currentTurn = 1,
  nextPayoutee,
  targetDueDate,
}: GroupHeroProps) {
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const billingLabel =
    BILLING_CYCLE_LABELS[billingCycle as keyof typeof BILLING_CYCLE_LABELS] ||
    billingCycle;

  const topBarTone = isCycleDone
    ? "bg-success"
    : hasStarted
    ? "bg-brand-accent"
    : "bg-brand-gold";

  return (
    <section className="rounded-sm shadow-elevated dark:border dark:border-surface-inverse-border">
      <OpticalSurface
        tone="anchor"
        spotlightSize={520}
        className="siklo-surface-anchor overflow-hidden rounded-sm"
      >
        <div className={`h-1 w-full ${topBarTone}`} />

        <div className="grid grid-cols-1 xl:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-5 p-6 sm:p-8 xl:col-span-8">
            <div className="space-y-3">
              <GroupHeroHeader
                name={name}
                description={description}
                billingLabel={billingLabel}
                hasStarted={hasStarted}
                isCycleDone={isCycleDone}
                isOrganizer={isOrganizer}
                onOpenEdit={() => setIsEditModalOpen(true)}
              />
            </div>

            <GroupHeroActions
              hasStarted={hasStarted}
              isCycleDone={isCycleDone}
              isOrganizer={isOrganizer}
              isOrganizerParticipating={isOrganizerParticipating}
              isCurrentUserPaid={isCurrentUserPaid}
              isCurrentUserPending={isCurrentUserPending}
              isCurrentUserRejected={isCurrentUserRejected}
              roundId={roundId}
              isUserMember={isUserMember}
              currentTurn={currentTurn}
              onOpenPay={() => setIsPayModalOpen(true)}
            />
          </div>

          <div className="flex min-w-0 flex-col justify-center border-t border-surface-inverse-border bg-white/[0.03] p-6 sm:p-8 xl:col-span-4 xl:border-t-0 xl:border-l">
            {isCycleDone ? (
              <GroupHeroCompletedBadge />
            ) : isOrganizer && !hasStarted && inviteCode ? (
              <GroupHeroInviteCodeCard
                inviteCode={inviteCode}
                copied={copied}
                onCopyInviteCode={onCopyInviteCode}
              />
            ) : (
              <GroupHeroWisdomQuoteCard />
            )}
          </div>
        </div>
      </OpticalSurface>

      {roundId && isPayModalOpen && (
        <PaymentSubmissionModal
          isOpen={isPayModalOpen}
          onClose={() => setIsPayModalOpen(false)}
          roundId={roundId}
          baseAmount={contributionAmount}
          organizerFeeAmount={organizerFeeAmount}
          isOrganizer={isOrganizer}
          hasAlreadyPaidOrganizerFee={hasAlreadyPaidOrganizerFee}
          targetDueDate={targetDueDate ?? nextPayoutee?.payoutDate}
          gracePeriodDays={gracePeriodDays}
          latePenaltyRate={latePenaltyAmount}
          allowedMethods={allowedMethods}
          organizerPaymentDetails={organizerPaymentDetails}
        />
      )}

      {groupId && isEditModalOpen && (
        <EditGroupModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          groupId={groupId}
          initialData={{
            name,
            description,
            contributionAmount,
            maxMembers,
            gracePeriodDays,
            latePenaltyAmount,
            allowedPaymentMethods: allowedMethods,
            paymentDetails: organizerPaymentDetails,
            billingCycle,
            payoutSequence,
          }}
        />
      )}
    </section>
  );
}
