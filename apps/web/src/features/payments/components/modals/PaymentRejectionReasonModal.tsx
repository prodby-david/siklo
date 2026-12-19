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
import { XCircle } from "lucide-react";
import { rejectPaymentSchema, type RejectPaymentDTO } from "@siklo/shared-schemas";
import type { PaymentRejectionReasonModalProps } from "../../types/payment.types";
import PaymentReceiptUploader from "../elements/PaymentReceiptUploader";
import PaymentErrorAlert from "../elements/PaymentErrorAlert";
import Loader from "@/shared/components/loader/Loader";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import useRejectPayment from "../../hooks/useRejectPayment";
import useReceiptImageUpload from "../../hooks/useReceiptImageUpload";

export default function PaymentRejectionReasonModal({
  isOpen,
  onClose,
  paymentId,
  memberName,
  onSuccess,
}: PaymentRejectionReasonModalProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { reject, isRejecting } = useRejectPayment();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<RejectPaymentDTO>({
    resolver: zodResolver(rejectPaymentSchema),
    defaultValues: {
      rejectionReason: "",
      rejectionProofUrl: "",
    },
  });

  const {
    previewImage,
    errorMessage: uploadError,
    handleImageUpload,
    handleClearImage,
  } = useReceiptImageUpload({
    onImageSet: (base64Url) => setValue("rejectionProofUrl", base64Url),
    onImageClear: () => setValue("rejectionProofUrl", ""),
  });

  const onSubmit = async (data: RejectPaymentDTO) => {
    setErrorMessage(null);
    try {
      await reject({
        paymentId,
        data: {
          rejectionReason: data.rejectionReason.trim(),
          rejectionProofUrl: data.rejectionProofUrl?.trim() || undefined,
        },
      });

      reset();
      handleClearImage();
      await onSuccess?.();
      onClose();
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          "Failed to reject payment. Please try again.",
        ),
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {isRejecting && <Loader text="Updating payment status..." />}
        <form
          onSubmit={handleSubmit(onSubmit, (formErrors) => {
            const firstError = Object.values(formErrors)[0]?.message;
            toast.error(
              firstError ? String(firstError) : "Please provide a reason for rejecting the payment."
            );
          })}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle className="siklo-display flex items-center gap-2 text-lg text-danger">
              <XCircle className="h-5 w-5" />
              <span>Reject Payment Proof</span>
            </DialogTitle>
            <DialogDescription>
              <span className="block text-xs text-neutral-subtext">
                Provide a reason for rejecting <strong className="text-foreground">{memberName}&apos;s</strong> payment.
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              Rejection Reason <span className="text-danger">*</span>
            </label>
            <textarea
              rows={3}
              {...register("rejectionReason")}
              placeholder="e.g. Reference number does not match receipt screenshot or transaction statement."
              className={`w-full text-xs p-2.5 rounded-sm border bg-background text-foreground focus:outline-none ${
                errors.rejectionReason
                  ? "border-danger-border focus:border-danger"
                  : "border-neutral-border focus:border-danger"
              }`}
            />
            {errors.rejectionReason && (
              <p className="text-[11px] font-semibold text-danger">
                {errors.rejectionReason.message}
              </p>
            )}
          </div>

          <PaymentReceiptUploader
            previewImage={previewImage}
            onImageChange={handleImageUpload}
            onClearImage={handleClearImage}
            label="Organizer Rejection Proof Image (Optional)"
            isRejection={true}
          />

          <PaymentErrorAlert message={errorMessage || uploadError} />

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
              disabled={isRejecting}
              className="h-11 w-full cursor-pointer rounded-sm bg-danger text-xs font-extrabold text-brand-accent-foreground transition-opacity hover:opacity-90 active:scale-98 disabled:opacity-50 sm:flex-1"
            >
              {isRejecting ? "Rejecting..." : "Confirm Rejection"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
