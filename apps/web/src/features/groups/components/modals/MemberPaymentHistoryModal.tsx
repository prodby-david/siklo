"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import { Receipt } from "lucide-react";
import { EmptyCycleMotif } from "@/shared/components/delight";
import type { MemberPaymentHistoryModalProps } from "@/features/groups/types/showcase.types";
import MemberPaymentHistoryItem from "./elements/MemberPaymentHistoryItem";
import ReceiptImagePreviewModal from "@/features/payments/components/modals/ReceiptImagePreviewModal";

export default function MemberPaymentHistoryModal({
  isOpen,
  onClose,
  memberName,
  payments,
  rounds = [],
  currentCycle,
  selectedTurn,
}: MemberPaymentHistoryModalProps) {
  const [selectedReceiptUrl, setSelectedReceiptUrl] = useState<string | null>(
    null,
  );

  const getPaymentRoundInfo = (roundId: string) => {
    const round = rounds.find((r) => r.id === roundId);
    return {
      cycleNumber: round?.cycleNumber ?? currentCycle,
      roundNumber: round?.roundNumber ?? selectedTurn,
    };
  };

  const totalCompletedAmount = payments
    .filter((payment) => payment.status === "VERIFIED")
    .reduce(
      (total, payment) => total + Number(payment.totalAmount || 0),
      0,
    );

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-sm border border-neutral-border p-0 sm:max-w-lg">
        <div className="border-b border-neutral-border/80 bg-card p-5 sm:p-6">
          <DialogHeader className="space-y-1 text-left">
            <DialogTitle className="siklo-display flex items-center gap-2 text-lg text-foreground">
              <Receipt className="h-4.5 w-4.5 text-brand-accent" />
              <span>Payment History</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-subtext">
              Transactions for <strong className="text-foreground">{memberName}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 grid grid-cols-2 divide-x divide-neutral-border/80 rounded-sm border border-neutral-border/80 bg-surface-sunken/50">
            <div className="p-3.5">
              <span className="block text-[11px] font-medium text-neutral-subtext">
                Total Payments
              </span>
              <span className="siklo-metric mt-1 block text-lg text-foreground">
                {payments.length}{" "}
                <span className="text-xs font-medium tracking-normal text-neutral-subtext">
                  {payments.length === 1 ? "Record" : "Records"}
                </span>
              </span>
            </div>
            <div className="p-3.5">
              <span className="block text-[11px] font-medium text-neutral-subtext">
                Completed Total
              </span>
              <span className="siklo-metric mt-1 block text-lg text-brand-accent">
                <span className="siklo-currency opacity-85">₱</span>
                {totalCompletedAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="max-h-[55dvh] flex-1 divide-y divide-neutral-border overflow-y-auto px-5 py-2 sm:px-6">
          {payments.length > 0 ? (
            payments.map((p) => (
              <MemberPaymentHistoryItem
                key={p.id}
                payment={p}
                roundInfo={getPaymentRoundInfo(p.roundId)}
                onViewReceipt={setSelectedReceiptUrl}
              />
            ))
          ) : (
            <div className="my-4 flex flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-neutral-border bg-surface-sunken/40 px-4 py-10 text-center">
              <EmptyCycleMotif variant="ledger" size="sm" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-foreground">No payments recorded yet</p>
                <p className="text-[11px] text-neutral-subtext">
                  Verified contributions and receipts for this member will appear here.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-neutral-border bg-card p-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 w-full cursor-pointer rounded-sm border border-neutral-border bg-card px-5 text-xs font-bold text-foreground transition-[background-color,transform] duration-150 hover:bg-surface-sunken active:scale-[0.98] sm:w-auto"
          >
            Close
          </button>
        </div>
        </DialogContent>
      </Dialog>

      <ReceiptImagePreviewModal
        isOpen={Boolean(selectedReceiptUrl)}
        onClose={() => setSelectedReceiptUrl(null)}
        imageUrl={selectedReceiptUrl}
        title={`${memberName}'s Payment Receipt`}
      />
    </>
  );
}
