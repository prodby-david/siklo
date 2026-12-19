"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Check, UserX, Users, FileImage } from "lucide-react";
import { ReceiptImagePreviewModalProps } from "../../types/payment.types";

export default function ReceiptImagePreviewModal({
  isOpen,
  onClose,
  imageUrl,
  title = "Payment Receipt Verification",
  payment,
  onApprove,
  onReject,
  isProcessing = false,
}: ReceiptImagePreviewModalProps) {
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-y-auto p-5 sm:max-w-2xl sm:p-6">
        <DialogHeader className="w-full border-b border-neutral-border pb-3">
          <div className="flex items-center justify-between gap-2 pr-6">
            <DialogTitle className="siklo-display text-base text-foreground sm:text-lg">
              {title}
            </DialogTitle>
            {payment?.group && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-neutral-border bg-surface-sunken px-2.5 py-0.5 text-[11px] font-bold text-foreground">
                <Users className="h-3 w-3 text-brand-accent" />
                <span>{payment.group.name}</span>
              </span>
            )}
          </div>
        </DialogHeader>

        {payment && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-neutral-border bg-surface-sunken/70 p-3.5 text-xs">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-foreground">
                  {payment.user?.name || "Member"}
                </span>
                <span className="rounded-sm bg-brand-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-accent siklo-tabular">
                  Turn #{payment.round?.roundNumber || 1}
                </span>
                <span className="font-medium text-neutral-subtext">
                  {payment.paymentMethod.replace("_", " ")}
                </span>
              </div>
              {payment.referenceNumber && (
                <span className="text-xs text-neutral-subtext">
                  Ref:{" "}
                  <strong className="font-mono font-semibold tracking-wider text-foreground siklo-tabular">
                    {payment.referenceNumber}
                  </strong>
                </span>
              )}
            </div>

            <span className="siklo-metric text-xl text-foreground">
              <span className="siklo-currency text-neutral-subtext">₱</span>
              {payment.totalAmount.toLocaleString()}
            </span>
          </div>
        )}

        <div className="relative flex h-[36vh] max-h-[420px] w-full items-center justify-center overflow-hidden rounded-sm border border-neutral-border bg-surface-sunken sm:h-[48vh]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt="Receipt Proof"
              fill
              unoptimized
              sizes="(max-width: 672px) 100vw, 672px"
              className="object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-neutral-subtext">
              <FileImage className="h-8 w-8 opacity-40" />
              <span className="text-xs font-semibold">No Receipt Image Uploaded</span>
            </div>
          )}
        </div>

        {payment && (onApprove || onReject) && (
          <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-border pt-3 sm:flex-row sm:items-center sm:justify-end">
            {onReject && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  onClose();
                  onReject(payment.id, payment.user?.name || "Member");
                }}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-danger-border bg-danger-bg px-5 text-xs font-extrabold text-danger transition-opacity hover:opacity-85 active:scale-98 disabled:opacity-50 sm:w-auto"
              >
                <UserX className="h-4 w-4" />
                <span>Reject</span>
              </button>
            )}

            {onApprove && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={async () => {
                  try {
                    await onApprove(payment.id);
                    onClose();
                  } catch {
                  }
                }}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-success px-5 text-xs font-extrabold text-brand-accent-foreground transition-opacity hover:opacity-90 active:scale-98 disabled:opacity-50 sm:w-auto"
              >
                <Check className="h-4 w-4 stroke-[2.5]" />
                <span>{isProcessing ? "Approving..." : "Approve Payment"}</span>
              </button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
