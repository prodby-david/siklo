"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { FileImage, ShieldCheck } from "lucide-react";
import { CycleMilestoneSeal } from "@/shared/components/delight";
import {
  confirmPayoutReceiptSchema,
  ConfirmPayoutReceiptDTO,
} from "@siklo/shared-schemas";
import Loader from "@/shared/components/loader/Loader";
import { toast } from "sonner";
import type { ConfirmPayoutReceiptModalProps } from "../../types/payment.types";
import ReceiptImagePreviewModal from "./ReceiptImagePreviewModal";

export default function ConfirmPayoutReceiptModal({
  isOpen,
  onClose,
  roundId,
  cycleNumber,
  turnNumber,
  poolTotal,
  isOrganizerRecipient = false,
  disbursementReferenceNumber,
  disbursementProofUrl,
  onConfirmReceipt,
  isConfirming = false,
}: ConfirmPayoutReceiptModalProps) {
  const [isProofPreviewOpen, setIsProofPreviewOpen] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConfirmPayoutReceiptDTO>({
    resolver: zodResolver(confirmPayoutReceiptSchema),
    defaultValues: {
      roundId,
      notes: "",
    },
  });

  const handleFormSubmit = async (data: ConfirmPayoutReceiptDTO) => {
    try {
      await onConfirmReceipt(data);
      onClose();
    } catch {
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {isConfirming && <Loader text="Confirming payout receipt..." />}
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle className="siklo-display flex items-center gap-2 text-lg text-foreground">
              <CycleMilestoneSeal size={22} tone="success" variant="check" />
              <span>
                {isOrganizerRecipient
                  ? "Self-Confirm Organizer Payout"
                  : "Confirm Payout Received"}
              </span>
            </DialogTitle>
            <DialogDescription>
              <span className="block text-xs text-neutral-subtext">
                {isOrganizerRecipient
                  ? "Recorded as an organizer self-confirmation on the group ledger."
                  : "Verify receipt to mark this turn complete on the group ledger."}
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="relative overflow-hidden rounded-sm border border-success/35 bg-success-bg p-4">
            <svg
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -right-7 -top-7 h-28 w-28 select-none text-success/16"
            >
              <circle cx="60" cy="60" r="26" stroke="currentColor" strokeWidth="1.25" />
              <circle cx="60" cy="60" r="40" stroke="currentColor" strokeWidth="1" strokeDasharray="4 5" />
              <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="1" />
            </svg>
            <div className="relative flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <CycleMilestoneSeal size={36} tone="success" variant="complete" />
                <div>
                  <span className="block text-xs font-semibold text-foreground/80">
                    {isOrganizerRecipient
                      ? "Organizer Payout"
                      : "Lump-Sum Payout Received"}
                  </span>
                  <span className="siklo-metric block text-2xl text-success">
                    <span className="siklo-currency opacity-85">₱</span>
                    {poolTotal.toLocaleString()}
                  </span>
                </div>
              </div>
              <span className="self-start rounded-sm border border-success/35 bg-card px-3 py-1 text-xs font-extrabold text-success siklo-tabular sm:self-auto">
                Turn #{turnNumber} / Cycle {cycleNumber}
              </span>
            </div>
          </div>

          {(disbursementReferenceNumber || disbursementProofUrl) && (
            <div className="space-y-2 rounded-sm border border-neutral-border bg-surface-sunken/70 p-3 text-xs">
              {disbursementReferenceNumber && (
                <div className="font-mono text-[11px] font-semibold tracking-wider text-foreground siklo-tabular">
                  Ref: {disbursementReferenceNumber}
                </div>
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
          )}

          <form
            onSubmit={handleSubmit(handleFormSubmit, (formErrors) => {
              const firstError = Object.values(formErrors)[0]?.message;
              toast.error(
                firstError ? String(firstError) : "Please check the required confirmation fields."
              );
            })}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                Acknowledgment Note (Optional)
              </label>
              <textarea
                rows={2}
                {...register("notes")}
                placeholder="e.g. Received via GCash transfer. Thank you organizer!"
                className="w-full rounded-sm border border-neutral-border bg-background p-2.5 text-xs text-foreground focus:border-brand-accent focus:outline-none"
              />
              {errors.notes && (
                <p className="text-[11px] font-semibold text-danger">
                  {errors.notes.message}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-border pt-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isConfirming}
                className="h-11 w-full cursor-pointer rounded-sm border-neutral-border text-xs font-bold text-foreground hover:bg-surface-sunken sm:w-auto"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isConfirming}
                className="h-11 w-full cursor-pointer rounded-sm bg-success px-5 text-xs font-extrabold text-brand-accent-foreground transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98] sm:w-auto"
              >
                <ShieldCheck className="mr-1.5 h-4 w-4" />
                {isConfirming
                  ? "Confirming..."
                  : isOrganizerRecipient
                    ? "Self-Confirm Payout"
                    : "I Received My Payout"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>

      <ReceiptImagePreviewModal
        isOpen={isProofPreviewOpen}
        onClose={() => setIsProofPreviewOpen(false)}
        imageUrl={disbursementProofUrl ?? null}
        title="Disbursement Proof"
      />
    </Dialog>
  );
}
