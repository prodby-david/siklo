"use client";

import { useState } from "react";
import { HandCoins } from "lucide-react";
import type { DisbursePayoutDTO } from "@siklo/shared-schemas";
import DisbursePayoutModal from "@/features/payments/components/modals/DisbursePayoutModal";
import type { DisbursePayoutActionProps } from "@/features/groups/types/showcase.types";

export default function DisbursePayoutAction({
  group,
  currentRound,
  currentCycle,
  selectedMemberName,
  selectedMembership,
  selectedTurn,
  poolTotal,
  isDisbursingPayout,
  onDisbursePayout,
}: DisbursePayoutActionProps) {
  const [isDisburseModalOpen, setIsDisburseModalOpen] = useState(false);
  const activeTurnCount =
    group.activeMemberCount ?? group.memberships?.length ?? group.maxMembers;
  const isFinalTurnInCycle = selectedTurn >= activeTurnCount;
  const isFinalCycle = currentCycle >= (group.cycleDuration || 1);

  const buttonLabel = isDisbursingPayout
    ? "Disbursing..."
    : isFinalTurnInCycle && isFinalCycle
      ? `Release Final Payout & Complete Group (₱${poolTotal.toLocaleString()})`
      : isFinalTurnInCycle
        ? `Release Payout & Start Cycle #${currentCycle + 1} (₱${poolTotal.toLocaleString()})`
        : `Release Payout & Start Turn #${selectedTurn + 1} (₱${poolTotal.toLocaleString()})`;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsDisburseModalOpen(true)}
        disabled={isDisbursingPayout}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-accent px-4 text-sm font-extrabold text-brand-accent-foreground shadow-accent siklo-tabular transition-colors hover:bg-brand-accent-hover active:scale-98 disabled:opacity-50"
      >
        <HandCoins className="h-4 w-4 shrink-0" />
        <span>{buttonLabel}</span>
      </button>

      {group.id && isDisburseModalOpen && currentRound && (
        <DisbursePayoutModal
          isOpen={isDisburseModalOpen}
          onClose={() => setIsDisburseModalOpen(false)}
          groupId={group.id}
          roundId={currentRound.id}
          cycleNumber={currentCycle}
          recipientName={selectedMemberName}
          recipientPaymentAccounts={selectedMembership?.user?.paymentAccounts}
          allowedMethods={group.allowedPaymentMethods}
          turnNumber={selectedTurn}
          poolTotal={poolTotal}
          onDisburse={async (data: DisbursePayoutDTO) => {
            if (onDisbursePayout) {
              await onDisbursePayout({
                paymentMethod: data.paymentMethod,
                referenceNumber: data.referenceNumber || "",
                proofUrl: data.proofUrl || "",
              });
            }
          }}
          isDisbursing={isDisbursingPayout}
        />
      )}
    </>
  );
}
