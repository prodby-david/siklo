"use client";

import { useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  paymentSubmissionFormSchema,
  type PaymentSubmissionFormDTO,
} from "@siklo/shared-schemas";
import type { PaymentMethod } from "../types/payment.types";
import {
  calculateEffectiveDeadline,
  calculateDaysOverdue,
  calculateRoundedLatePenalty,
} from "../utils/payment.helper";
import useSubmitPayment from "./useSubmitPayment";
import { getApiErrorMessage } from "@/shared/utils/error.helper";

interface UsePaymentSubmissionFormOptions {
  roundId: string;
  baseAmount: number;
  organizerFeeAmount?: number;
  isOrganizer?: boolean;
  hasAlreadyPaidOrganizerFee?: boolean;
  targetDueDate?: Date | string | null;
  gracePeriodDays?: number;
  latePenaltyRate?: number;
  allowedMethods: PaymentMethod[];
  hasProofImage?: boolean;
  onUploadProof?: () => Promise<string | undefined>;
  onProofError?: (message: string | null) => void;
  onSuccess?: () => void;
  overrideLateFee?: number;
}

export function usePaymentSubmissionForm({
  roundId,
  baseAmount,
  organizerFeeAmount = 0,
  isOrganizer = false,
  hasAlreadyPaidOrganizerFee = false,
  targetDueDate,
  gracePeriodDays = 0,
  latePenaltyRate = 0,
  allowedMethods,
  hasProofImage = false,
  onUploadProof,
  onProofError,
  onSuccess,
  overrideLateFee,
}: UsePaymentSubmissionFormOptions) {
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [currentTimestamp] = useState(() => Date.now());

  const isFeeEligible =
    !isOrganizer && !hasAlreadyPaidOrganizerFee && organizerFeeAmount > 0;

  const effectiveDeadline = calculateEffectiveDeadline(
    targetDueDate,
    gracePeriodDays,
  );
  const daysOverdue = calculateDaysOverdue(effectiveDeadline, currentTimestamp);
  const computedLateFee = calculateRoundedLatePenalty(
    baseAmount,
    latePenaltyRate,
    daysOverdue,
  );
  const lateFee =
    overrideLateFee !== undefined ? overrideLateFee : computedLateFee;
  const effectiveOrganizerFee = isFeeEligible ? organizerFeeAmount : 0;
  const totalAmount = baseAmount + lateFee + effectiveOrganizerFee;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
    reset,
  } = useForm<PaymentSubmissionFormDTO>({
    resolver: zodResolver(paymentSubmissionFormSchema),
    defaultValues: {
      paymentMethod: allowedMethods[0] || "E_WALLET",
      referenceNumber: "",
    },
  });

  const selectedPaymentMethod = useWatch({
    control,
    name: "paymentMethod",
  });
  const { submit, isSubmitting: isMutating } = useSubmitPayment();
  const isSubmitting = isUploadingProof || isMutating;

  const handleFormSubmit = async (data: PaymentSubmissionFormDTO) => {
    setSubmissionError(null);
    onProofError?.(null);

    if (data.paymentMethod !== "CASH" && !hasProofImage) {
      const proofMessage = "Payment receipt or proof screenshot is required";
      onProofError?.(proofMessage);
      toast.error(proofMessage);
      return;
    }

    try {
      let proofUrl: string | undefined;
      if (hasProofImage && onUploadProof) {
        setIsUploadingProof(true);
        try {
          proofUrl = await onUploadProof();
        } finally {
          setIsUploadingProof(false);
        }
      }

      await submit({
        roundId,
        paymentMethod: data.paymentMethod,
        referenceNumber:
          data.paymentMethod === "CASH"
            ? undefined
            : data.referenceNumber?.trim() || undefined,
        proofUrl,
      });
      reset();
      onSuccess?.();
    } catch (err: unknown) {
      setSubmissionError(getApiErrorMessage(err, "Failed to submit payment"));
    }
  };

  return {
    register,
    control,
    setValue,
    errors,
    isSubmitting,
    submissionError,
    setSubmissionError,
    selectedPaymentMethod,
    isFeeEligible,
    lateFee,
    effectiveOrganizerFee,
    totalAmount,
    daysOverdue,
    handleSubmit: (e?: React.BaseSyntheticEvent) =>
      handleSubmit(
        handleFormSubmit,
        (formErrors: FieldErrors<PaymentSubmissionFormDTO>) => {
          const firstError = Object.values(formErrors)[0]?.message;
          toast.error(
            firstError
              ? String(firstError)
              : "Please fill in all required payment details.",
          );
        },
      )(e),
    reset,
  };
}

export default usePaymentSubmissionForm;
