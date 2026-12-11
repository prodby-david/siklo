"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import GroupHero from "../components/details/GroupHero";
import GroupCompletedLandmark from "../components/details/GroupCompletedLandmark";
import GroupStatsGrid from "../components/details/GroupStatsGrid";
import GroupCycleActionBanner from "../components/details/showcase/GroupCycleActionBanner";
import DigitalPayoutNoticeBanner from "../components/details/DigitalPayoutNoticeBanner";
import { RevealSection } from "@/shared/motion";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { hasPaymentAccountForMethod } from "@/shared/utils/hasUsablePaymentAccount";
import GroupInfoCard from "../components/details/GroupInfoCard";
import UnstartedCyclePreparationGuide from "../components/details/UnstartedCyclePreparationGuide";
import GroupActivityLogs from "../components/details/GroupActivityLogs";
import GroupTurnShowcase from "../components/details/GroupTurnShowcase";
import GroupRoundsStatusCard from "../components/details/GroupRoundsStatusCard";
import IncomingPaymentsVerificationSection from "@/features/payments/components/IncomingPaymentsVerificationSection";
import { useGroupPageController } from "../hooks/useGroupPageController";
import GroupPageLoadingState from "../components/details/states/GroupPageLoadingState";
import GroupNotFoundState from "../components/details/states/GroupNotFoundState";

export default function GroupDetailsUI() {
  const {
    data,
    isLoading,
    isConnected,
    copied,
    handleCopyInviteCode,
    timeline,
    isOrganizer,
    hasStarted,
    isMembersFull,
    isCycleDone,
    currentCycle,
    currentTurn,
    currentRoundId,
    currentMembership,
    hasAlreadyPaidOrganizerFee,
    isCurrentUserPaid,
    isCurrentUserPending,
    handleStartCycle,
    isStarting,
    handleDeleteGroup,
    isDeleting,
    currentUserId,
  } = useGroupPageController();
  const { data: currentUser, isLoading: isCurrentUserLoading } =
    useGetCurrentName();

  if (isLoading) {
    return <GroupPageLoadingState />;
  }

  if (!data || !timeline) {
    return <GroupNotFoundState />;
  }

  const allowedMethods: string[] = data.allowedPaymentMethods ?? [];
  const isDigitalOnlyCircle =
    allowedMethods.length > 0 && !allowedMethods.includes("CASH");
  const hasMatchingDigitalPayoutAccount =
    !isDigitalOnlyCircle ||
    allowedMethods.some((method: string) =>
      hasPaymentAccountForMethod(currentUser?.paymentAccounts, method),
    ) ||
    Boolean(currentMembership?.paymentAccountDetails?.trim());
  const shouldShowDigitalPayoutNotice =
    Boolean(currentMembership) &&
    !isCycleDone &&
    !isCurrentUserLoading &&
    isDigitalOnlyCircle &&
    !hasMatchingDigitalPayoutAccount;

  return (
    <main className="min-h-screen flex-1 bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div>
          <Link
            href="/group"
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-neutral-border bg-card px-3 py-2 text-xs font-bold text-neutral-subtext transition-colors duration-150 hover:border-brand-accent/50 hover:text-foreground active:scale-98"
          >
            <ArrowLeft className="h-4 w-4 text-brand-accent" />
            <span>Back to Groups</span>
          </Link>
        </div>

        <GroupHero
          groupId={data.id}
          name={data.name}
          description={data.description}
          billingCycle={data.billingCycle}
          inviteCode={data.inviteCode}
          copied={copied}
          onCopyInviteCode={handleCopyInviteCode}
          hasStarted={hasStarted}
          isCycleDone={isCycleDone}
          isOrganizer={isOrganizer}
          isOrganizerParticipating={data.isOrganizerParticipating !== false}
          isUserMember={Boolean(currentMembership)}
          allowedMethods={data.allowedPaymentMethods || ["E_WALLET", "BANK_TRANSFER", "CASH"]}
          organizerPaymentDetails={data.paymentDetails}
          contributionAmount={data.contributionAmount}
          organizerFeeAmount={data.organizerFeeAmount}
          hasAlreadyPaidOrganizerFee={hasAlreadyPaidOrganizerFee}
          gracePeriodDays={data.gracePeriodDays}
          latePenaltyAmount={data.latePenaltyAmount}
          currentMemberMethod={currentMembership?.preferredPaymentMethod}
          currentMemberAccountDetails={currentMembership?.paymentAccountDetails}
          maxMembers={data.maxMembers}
          payoutSequence={data.payoutSequence}
          isCurrentUserPaid={isCurrentUserPaid}
          isCurrentUserPending={isCurrentUserPending}
          currentTurn={currentTurn}
          roundId={currentRoundId}
          nextPayoutee={data.nextPayoutee}
        />

        {isCycleDone && (
          <GroupCompletedLandmark
            groupName={data.name}
            cycleDuration={data.cycleDuration}
            totalRounds={timeline.totalRounds}
            totalPayout={timeline.totalPayout}
          />
        )}

        <GroupCycleActionBanner
          hasStarted={hasStarted}
          isCycleDone={isCycleDone}
          isOrganizer={isOrganizer}
          isUserMember={Boolean(currentMembership)}
          isCurrentUserPaid={isCurrentUserPaid}
          isCurrentUserPending={isCurrentUserPending}
          currentCycle={currentCycle}
          currentTurn={currentTurn}
          cycleDuration={data.cycleDuration}
          maxMembers={data.maxMembers}
          membershipsCount={data._count?.memberships ?? 0}
          contributionAmount={data.contributionAmount}
          totalPayout={timeline.totalPayout}
        />

        {shouldShowDigitalPayoutNotice && (
          <DigitalPayoutNoticeBanner allowedMethods={allowedMethods} />
        )}

        <GroupTurnShowcase
          groupId={data.id}
          name={data.name}
          memberships={data.memberships}
          organizerId={data.organizerId}
          contributionAmount={data.contributionAmount}
          maxMembers={data.maxMembers}
          cycleDuration={data.cycleDuration}
          billingCycle={data.billingCycle}
          payoutSequence={data.payoutSequence}
          startDate={data.startDate}
          isOrganizer={isOrganizer}
          hasStarted={hasStarted}
          currentUserId={currentUserId}
          isCycleDone={isCycleDone}
          payments={data.payments}
          rounds={data.rounds}
          allowedPaymentMethods={data.allowedPaymentMethods}
          paymentDetails={data.paymentDetails}
          gracePeriodDays={data.gracePeriodDays}
          latePenaltyAmount={data.latePenaltyAmount}
          organizerFeeAmount={data.organizerFeeAmount}
          inviteCode={data.inviteCode}
        />

        {hasStarted && isOrganizer && (
          <IncomingPaymentsVerificationSection
            groupId={data.id}
            isOrganizer={isOrganizer}
          />
        )}

        <RevealSection>
          <GroupStatsGrid
            contributionAmount={data.contributionAmount}
            maxMembers={data.maxMembers}
            cycleDuration={data.cycleDuration}
            billingCycle={data.billingCycle}
            membershipsCount={data._count?.memberships ?? 0}
            totalPayout={timeline.totalPayout}
            totalRounds={timeline.totalRounds}
          />
        </RevealSection>

        <RevealSection>
          <GroupRoundsStatusCard
            groupName={data.name}
            hasStarted={hasStarted}
            isCycleDone={isCycleDone}
            currentCycle={currentCycle}
            currentTurn={currentTurn}
            maxMembers={data.maxMembers}
            cycleDuration={data.cycleDuration}
            contributionAmount={data.contributionAmount}
            organizerId={data.organizerId}
            organizerFeeAmount={data.organizerFeeAmount}
            rounds={data.rounds}
            payments={data.payments}
            memberships={data.memberships}
          />
        </RevealSection>

        <RevealSection className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-6 xl:col-span-7">
            {!hasStarted && !isCycleDone && (
              <UnstartedCyclePreparationGuide
                isOrganizer={isOrganizer}
                membershipsCount={data._count?.memberships ?? 0}
                maxMembers={data.maxMembers}
                inviteCode={data.inviteCode}
                copied={copied}
                onCopyInviteCode={handleCopyInviteCode}
                payoutSequence={data.payoutSequence}
                contributionAmount={data.contributionAmount}
                billingCycle={data.billingCycle}
              />
            )}

            {hasStarted && (
              <div>
                <GroupActivityLogs
                  group={data}
                  memberships={data.memberships}
                  isCycleDone={isCycleDone}
                  isConnected={isConnected}
                />
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
            <GroupInfoCard
              groupName={data.name}
              startDate={data.startDate}
              endDate={timeline.endDate}
              totalDays={timeline.totalDays}
              billingCycle={data.billingCycle}
              payoutSequence={data.payoutSequence}
              organizerId={data.organizerId}
              organizerName={data.organizer?.name}
              organizerContact={data.organizer?.contactNumber}
              isOrganizer={isOrganizer}
              hasStarted={hasStarted}
              onStartCycle={handleStartCycle}
              isStarting={isStarting}
              isMembersFull={isMembersFull}
              onDeleteGroup={handleDeleteGroup}
              isDeleting={isDeleting}
              membershipsCount={data._count?.memberships ?? 0}
              isCycleDone={isCycleDone}
              allowedMethods={data.allowedPaymentMethods}
              paymentDetails={data.paymentDetails}
              gracePeriodDays={data.gracePeriodDays}
              latePenaltyAmount={data.latePenaltyAmount}
            />
          </div>
        </RevealSection>
      </div>
    </main>
  );
}
