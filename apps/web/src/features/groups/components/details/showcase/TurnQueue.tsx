import { Users } from "lucide-react";
import { getPayoutDate } from "@/features/groups/utils/groupCalculations";
import type {
  MemberContributionActivityStatus,
  TurnQueueProps,
} from "@/features/groups/types/showcase.types";
import ShowcaseTurnCard from "./ShowcaseTurnCard";

export default function TurnQueue({
  memberships,
  rounds,
  maxMembers,
  selectedTurn,
  currentCycle,
  currentTurn,
  hasStarted,
  isCycleDone = false,
  startDate,
  billingCycle,
  completedDisbursementDates,
  readyForPayoutTurns,
  confirmedTurns,
  disbursedTurns,
  activePaidUserIds,
  activePendingUserIds,
  activeRejectedUserIds,
  organizerId,
  onSelectTurn,
}: TurnQueueProps) {
  const slotCount =
    hasStarted && memberships.length > 0 ? memberships.length : maxMembers;

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-sm bg-surface-sunken p-3.5 sm:p-4 xl:col-span-5">
      <div className="flex items-center justify-between px-1">
        <span className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
          <Users className="h-3.5 w-3.5 text-brand-accent" />
          <span>Turn Queue</span>
        </span>
        <span className="rounded-sm bg-card px-2.5 py-0.5 text-[11px] font-bold text-neutral-subtext tabular-nums border border-neutral-border">
          {memberships.length} / {slotCount}
        </span>
      </div>

      <div className="max-h-[460px] space-y-2 overflow-y-auto pr-0.5 no-scrollbar">
        {Array.from({ length: slotCount }).map((_, index) => {
          const position = index + 1;
          const membership = memberships.find(
            (member) => member.position === position,
          );
          const turnKey = `${currentCycle}-${position}`;
          const round = rounds.find(
            (item) =>
              item.cycleNumber === currentCycle &&
              item.roundNumber === position,
          );
          const isReceived =
            round?.status === "RECEIVED" ||
            confirmedTurns.has(turnKey);
          const isDisbursed =
            !isReceived &&
            (round?.status === "DISBURSED" || disbursedTurns.has(turnKey));
          const isReadyForPayout = Boolean(
            hasStarted &&
              !isReceived &&
              !isDisbursed &&
              readyForPayoutTurns?.has(turnKey),
          );
          const memberUserId = membership?.userId;
          const memberPaymentStatus:
            | MemberContributionActivityStatus
            | undefined = memberUserId
            ? activeRejectedUserIds?.has(memberUserId)
              ? "REJECTED"
              : activePendingUserIds?.has(memberUserId)
                ? "PENDING"
                : activePaidUserIds?.has(memberUserId)
                  ? "PAID"
                  : "UNPAID"
            : undefined;

          const calculatedDate = round?.targetDate
            ? new Date(round.targetDate)
            : getPayoutDate(
                startDate,
                position,
                billingCycle,
                completedDisbursementDates,
                currentCycle,
                slotCount,
              );

          return (
            <ShowcaseTurnCard
              key={position}
              position={position}
              membership={membership}
              isSelected={selectedTurn === position}
              isReceived={isReceived}
              isDisbursed={isDisbursed}
              isReadyForPayout={isReadyForPayout}
              isCurrent={hasStarted && !isCycleDone && position === currentTurn}
              isCycleDone={isCycleDone}
              hasStarted={hasStarted}
              activeCollectionTurn={currentTurn}
              memberPaymentStatus={memberPaymentStatus}
              calculatedDate={calculatedDate}
              onSelect={onSelectTurn}
              organizerId={organizerId}
            />
          );
        })}
      </div>
    </section>
  );
}
