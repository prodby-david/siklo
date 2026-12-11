"use client";

import { AlertCircle, Save, Settings } from "lucide-react";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import useEditGroupForm from "../../hooks/useEditGroupForm";
import type { EditGroupModalProps } from "../../types/group.types";
import EditGroupBasicsFields from "../forms/EditGroupBasicsFields";
import EditGroupPaymentFields from "../forms/EditGroupPaymentFields";
import EditGroupScheduleFields from "../forms/EditGroupScheduleFields";

export default function EditGroupModal({
  isOpen,
  onClose,
  groupId,
  initialData,
}: EditGroupModalProps) {
  const {
    values,
    organizerAccounts,
    setValue,
    togglePaymentMethod,
    handleSubmit,
    isSubmitting,
    errorMessage,
  } = useEditGroupForm({ groupId, initialData, onClose });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5 p-1">
          <DialogHeader>
            <DialogTitle className="siklo-display flex items-center gap-2 text-lg text-foreground">
              <Settings className="h-5 w-5 text-brand-accent" />
              <span>Edit Group Settings</span>
            </DialogTitle>
            <DialogDescription>
              <span className="block text-xs text-neutral-subtext">
                Update parameters, contribution amount, penalties, and payment
                channels before cycle starts.
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <EditGroupBasicsFields
              values={values}
              isSubmitting={isSubmitting}
              onChange={setValue}
            />
            <EditGroupPaymentFields
              allowedMethods={values.allowedPaymentMethods}
              organizerAccounts={organizerAccounts}
              paymentDetails={values.paymentDetails}
              isSubmitting={isSubmitting}
              onToggleMethod={togglePaymentMethod}
              onPaymentDetailsChange={(paymentDetails) =>
                setValue("paymentDetails", paymentDetails)
              }
            />
            <EditGroupScheduleFields
              billingCycle={values.billingCycle}
              payoutSequence={values.payoutSequence}
              isSubmitting={isSubmitting}
              onBillingCycleChange={(billingCycle) =>
                setValue("billingCycle", billingCycle)
              }
              onPayoutSequenceChange={(payoutSequence) =>
                setValue("payoutSequence", payoutSequence)
              }
            />
          </div>

          {errorMessage && (
            <p className="flex items-center gap-1.5 rounded-sm border border-danger-border bg-danger-bg p-3 text-xs font-semibold text-danger">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-border/80 pt-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-11 w-full cursor-pointer rounded-sm border border-neutral-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-surface-sunken active:scale-98 sm:w-auto"
            >
              Cancel
            </button>
            <Button
              type="submit"
              variant="brand"
              size="lg"
              disabled={isSubmitting}
              className="w-full text-xs sm:w-auto"
            >
              <ActionStateLabel
                state={isSubmitting ? "loading" : "idle"}
                idleLabel="Save Changes"
                loadingLabel="Saving Changes..."
                idleIcon={<Save className="h-4 w-4" />}
              />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
