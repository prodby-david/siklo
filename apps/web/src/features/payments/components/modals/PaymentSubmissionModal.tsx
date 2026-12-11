"use client";

import { Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import { CreditCard } from "lucide-react";
import type { PaymentSubmissionModalProps } from "../../types/payment.types";
import PaymentMethodSelector from "../elements/PaymentMethodSelector";
import PaymentAccountDetailsCopyBox from "../elements/PaymentAccountDetailsCopyBox";
import PaymentReceiptUploader from "../elements/PaymentReceiptUploader";
import PaymentSummaryBreakdown from "../elements/PaymentSummaryBreakdown";
import PaymentErrorAlert from "../elements/PaymentErrorAlert";
import Loader from "@/shared/components/loader/Loader";
import useReceiptImageUpload from "../../hooks/useReceiptImageUpload";
import usePaymentSubmissionForm from "../../hooks/usePaymentSubmissionForm";

export default function PaymentSubmissionModal({
  isOpen,
  onClose,
  roundId,
  baseAmount,
  organizerFeeAmount = 0,
  isOrganizer = false,
  hasAlreadyPaidOrganizerFee = false,
  targetDueDate,
  gracePeriodDays = 0,
  latePenaltyRate = 0,
  allowedMethods,
  organizerPaymentDetails,
  overrideLateFee,
}: PaymentSubmissionModalProps) {
  const {
    previewImage,
    errorMessage: uploadError,
    handleImageUpload,
    handleClearImage,
  } = useReceiptImageUpload({
    onImageSet: (base64Url) => setValue("proofUrl", base64Url, { shouldValidate: true }),
    onImageClear: () => setValue("proofUrl", "", { shouldValidate: true }),
  });

  const {
    register,
    control,
    setValue,
    errors,
    isSubmitting,
    submissionError,
    selectedPaymentMethod,
    isFeeEligible,
    payOrganizerFeeNow,
    setPayOrganizerFeeNow,
    lateFee,
    effectiveOrganizerFee,
    totalAmount,
    handleSubmit,
  } = usePaymentSubmissionForm({
    roundId,
    baseAmount,
    organizerFeeAmount,
    isOrganizer,
    hasAlreadyPaidOrganizerFee,
    targetDueDate,
    gracePeriodDays,
    latePenaltyRate,
    allowedMethods,
    overrideLateFee,
    onSuccess: () => {
      handleClearImage();
      onClose();
    },
  });

  const activeError = submissionError || uploadError;
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md overflow-x-hidden no-scrollbar">
        {isSubmitting && <Loader text="Submitting payment proof..." />}
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="siklo-display flex items-center gap-2 text-lg text-foreground">
              <CreditCard className="h-5 w-5 text-brand-accent" />
              <span>Pay Contribution</span>
            </DialogTitle>
            <DialogDescription>
              <span className="block text-xs text-neutral-subtext">
                Upload proof of payment for organizer verification.
              </span>
            </DialogDescription>
          </DialogHeader>

          <PaymentSummaryBreakdown
            baseAmount={baseAmount}
            lateFee={lateFee}
            organizerFee={effectiveOrganizerFee}
            totalAmount={totalAmount}
          />

          {isFeeEligible && (
            <div className="flex items-start gap-2.5 rounded-sm border border-brand-accent/30 bg-brand-accent-soft p-3.5">
              <input
                type="checkbox"
                id="includeOrganizerFee"
                checked={payOrganizerFeeNow}
                onChange={(e) => setPayOrganizerFeeNow(e.target.checked)}
                className="mt-0.5 h-4 w-4 cursor-pointer rounded-sm accent-brand-accent"
              />
              <label
                htmlFor="includeOrganizerFee"
                className="cursor-pointer select-none text-xs"
              >
                <span className="block font-extrabold text-foreground siklo-tabular">
                  Pay One-Time Organizer Fee now (+₱
                  {organizerFeeAmount.toLocaleString()})
                </span>
                <span className="mt-0.5 block text-[11px] text-foreground/75">
                  Optional, or pay on a later turn before the cycle ends.
                </span>
              </label>
            </div>
          )}

          <Controller
            name="paymentMethod"
            control={control}
            render={({ field }) => (
              <PaymentMethodSelector
                allowedMethods={allowedMethods}
                selectedMethod={field.value}
                onSelectMethod={(method) => field.onChange(method)}
              />
            )}
          />

          {selectedPaymentMethod !== "CASH" && (
            <PaymentAccountDetailsCopyBox details={organizerPaymentDetails} />
          )}

          {selectedPaymentMethod !== "CASH" && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                Transaction Reference Number
              </label>
              <input
                type="text"
                {...register("referenceNumber")}
                placeholder="e.g. GCash Ref #123456789 or Bank Ref"
                className={`w-full rounded-sm border bg-background p-2.5 font-mono text-xs tracking-wider text-foreground focus:outline-none ${
                  errors.referenceNumber
                    ? "border-danger-border focus:border-danger"
                    : "border-neutral-border focus:border-brand-accent"
                }`}
              />
              {errors.referenceNumber && (
                <p className="text-[11px] font-semibold text-danger">
                  {errors.referenceNumber.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <PaymentReceiptUploader
              previewImage={previewImage}
              onImageChange={handleImageUpload}
              onClearImage={handleClearImage}
            />
            {errors.proofUrl && (
              <p className="text-[11px] font-semibold text-danger">
                {errors.proofUrl.message}
              </p>
            )}
          </div>

          <PaymentErrorAlert message={activeError} />

          <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-border pt-3 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="h-11 w-full cursor-pointer rounded-sm border border-neutral-border bg-card text-xs font-bold text-foreground transition-colors hover:bg-surface-sunken sm:flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full cursor-pointer rounded-sm bg-brand-accent text-xs font-extrabold text-brand-accent-foreground shadow-accent transition-colors hover:bg-brand-accent-hover active:scale-98 disabled:opacity-50 sm:flex-1"
            >
              {isSubmitting ? "Submitting..." : "Submit Payment"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
