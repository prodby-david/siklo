"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import {
  CheckCircle2,
  PhilippinePeso,
  Send,
} from "lucide-react";
import {
  disbursePayoutSchema,
  DisbursePayoutDTO,
  PaymentAccountDetailsDTO,
} from "@siklo/shared-schemas";
import PaymentMethodSelector from "../elements/PaymentMethodSelector";
import PaymentReceiptUploader from "../elements/PaymentReceiptUploader";
import PayoutRecipientAccounts from "../elements/PayoutRecipientAccounts";
import Loader from "@/shared/components/loader/Loader";
import { toast } from "sonner";
import { hasPaymentAccountForMethod } from "@/shared/utils/hasUsablePaymentAccount";
import useReceiptImageUpload from "../../hooks/useReceiptImageUpload";
import type {
  DisbursePayoutModalProps,
  PaymentMethod,
} from "../../types/payment.types";

function getDefaultDisbursementMethod(
  availableMethods: PaymentMethod[],
  recipientAccounts?: PaymentAccountDetailsDTO | null,
  preferredMethod?: string | null,
): PaymentMethod {
  const matchedPreferred = availableMethods.find(
    (method) =>
      method === preferredMethod &&
      (method === "CASH" ||
        hasPaymentAccountForMethod(recipientAccounts, method)),
  );
  if (matchedPreferred) return matchedPreferred;

  const matchedDigital = availableMethods.find(
    (method) =>
      method !== "CASH" &&
      hasPaymentAccountForMethod(recipientAccounts, method),
  );
  if (matchedDigital) return matchedDigital;

  if (availableMethods.includes("CASH")) return "CASH";

  return availableMethods[0] ?? "CASH";
}

export default function DisbursePayoutModal({
  isOpen,
  onClose,
  roundId,
  recipientName,
  recipientPaymentAccounts,
  recipientPaymentMethod,
  recipientAccountDetails,
  allowedMethods,
  turnNumber,
  poolTotal,
  onDisburse,
  isDisbursing = false,
}: DisbursePayoutModalProps) {
  const availableMethods: PaymentMethod[] =
    allowedMethods && allowedMethods.length > 0 ? allowedMethods : ["CASH"];
  const defaultPaymentMethod = getDefaultDisbursementMethod(
    availableMethods,
    recipientPaymentAccounts,
    recipientPaymentMethod,
  );

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<DisbursePayoutDTO>({
    resolver: zodResolver(disbursePayoutSchema),
    defaultValues: {
      roundId,
      paymentMethod: defaultPaymentMethod,
      referenceNumber: "",
      proofUrl: "",
    },
  });

  const selectedMethod =
    useWatch({ control, name: "paymentMethod" }) ?? defaultPaymentMethod;
  const isCashMethod = selectedMethod === "CASH";

  const {
    previewImage,
    handleImageUpload,
    handleClearImage,
  } = useReceiptImageUpload({
    onImageSet: (base64Url) => setValue("proofUrl", base64Url, { shouldValidate: true }),
    onImageClear: () => setValue("proofUrl", "", { shouldValidate: true }),
  });

  const handleSelectMethod = (method: PaymentMethod) => {
    setValue("paymentMethod", method, { shouldValidate: true });
    if (method === "CASH") {
      clearErrors(["referenceNumber", "proofUrl"]);
    }
  };

  const handleFormSubmit = async (data: DisbursePayoutDTO) => {
    await onDisburse(data);
    handleClearImage();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        {isDisbursing && <Loader text="Disbursing payout..." />}
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle className="siklo-display flex items-center gap-2 text-lg text-foreground">
              <CheckCircle2 className="h-5 w-5 text-brand-accent" />
              <span>Disburse Payout & Advance Round</span>
            </DialogTitle>
            <DialogDescription>
              <span className="block text-xs text-neutral-subtext">
                {isCashMethod
                  ? `Record an in-person cash handover to complete Turn #${turnNumber} and advance the group.`
                  : `Upload transfer proof to complete Turn #${turnNumber} and advance the group.`}
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="siklo-surface-anchor flex flex-col justify-between gap-3 rounded-sm p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-surface-inverse-border bg-white/[0.08] text-teal-400">
                <PhilippinePeso className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold tracking-[0.02em] text-surface-inverse-muted">
                  Total Disbursed Pool
                </span>
                <span className="siklo-metric block truncate text-2xl text-surface-inverse-foreground">
                  <span className="siklo-currency text-teal-400">₱</span>
                  {poolTotal.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="min-w-0 text-left sm:text-right">
              <span className="block text-[11px] font-bold text-surface-inverse-muted">
                Beneficiary
              </span>
              <span className="block truncate text-xs font-extrabold text-surface-inverse-foreground">
                {recipientName} (Turn #{turnNumber})
              </span>
            </div>
          </div>

          <PayoutRecipientAccounts
            paymentAccounts={recipientPaymentAccounts}
            preferredPaymentMethod={recipientPaymentMethod}
            legacyAccountDetails={recipientAccountDetails}
            allowedMethods={allowedMethods}
          />

          <form
            onSubmit={handleSubmit(handleFormSubmit, (formErrors) => {
              const firstError = Object.values(formErrors)[0]?.message;
              toast.error(
                firstError ? String(firstError) : "Please complete all required disbursement fields."
              );
            })}
            className="space-y-4"
          >
            {availableMethods.length > 1 && (
              <PaymentMethodSelector
                allowedMethods={availableMethods}
                selectedMethod={selectedMethod}
                onSelectMethod={handleSelectMethod}
                label="Disbursement Channel"
                layoutId="disburse-payout-method-selected"
              />
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                {isCashMethod
                  ? "Handover Note / Receipt # (Optional)"
                  : "Disbursement Reference Number"}
              </label>
              <input
                type="text"
                {...register("referenceNumber")}
                placeholder={
                  isCashMethod
                    ? "e.g. Handed cash in person at office"
                    : "e.g. GCash Ref #987654321 or Bank Transfer Ref"
                }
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

            <div className="space-y-1.5">
              <PaymentReceiptUploader
                previewImage={previewImage}
                onImageChange={handleImageUpload}
                onClearImage={handleClearImage}
                label={
                  isCashMethod
                    ? "Handover Photo / Signed Receipt (Optional)"
                    : "Transfer Proof Screenshot / Receipt"
                }
              />
              {errors.proofUrl && (
                <p className="text-[11px] font-semibold text-danger">
                  {errors.proofUrl.message}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-border pt-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isDisbursing}
                className="h-11 w-full cursor-pointer rounded-sm border-neutral-border text-xs font-bold text-foreground hover:bg-surface-sunken sm:w-auto"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isDisbursing}
                className="h-11 w-full cursor-pointer rounded-sm bg-brand-accent px-5 text-xs font-extrabold text-brand-accent-foreground shadow-accent hover:bg-brand-accent-hover sm:w-auto"
              >
                <Send className="mr-1.5 h-4 w-4" />
                {isDisbursing ? "Disbursing..." : "Disburse & Advance Round"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
