"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import type { PaymentAccountDetailsDTO } from "@siklo/shared-schemas";
import { MotionPanelSwap, MotionTabIndicator } from "@/shared/motion";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { hasPaymentAccountForMethod } from "@/shared/utils/hasUsablePaymentAccount";
import type { CreateGroupFormFieldsProps } from "@/features/groups/types/create-group-field.types";
import type { PaymentMethodKey } from "@/features/groups/types/group.types";
import useCreateGroupFormFields from "../../hooks/useCreateGroupFormFields";
import buildOrganizerPaymentDetails from "../../utils/buildOrganizerPaymentDetails";
import CreateGroupBasicsFields from "./CreateGroupBasicsFields";
import OrganizerParticipationSelector from "./OrganizerParticipationSelector";
import GroupPaymentMethodSelector from "./GroupPaymentMethodSelector";
import CreateGroupScheduleFields from "./CreateGroupScheduleFields";
import CreateGroupSubmitButton from "./CreateGroupSubmitButton";

export default function CreateGroupFormFields(
  props: CreateGroupFormFieldsProps,
) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const { data: user } = useGetCurrentName();
  const organizerAccounts = user?.paymentAccounts as
    | PaymentAccountDetailsDTO
    | undefined;

  const {
    register,
    errors,
    setValue,
    control,
    watch,
    selectedPayoutSequence,
    selectedBillingCycle,
    isPending,
    handleSubmit,
    handleBillingCycleSelect,
    handlePayoutSequenceSelect,
  } = useCreateGroupFormFields(props);

  const selectedPaymentMethods = watch("allowedPaymentMethods") || ["CASH"];

  const handleTogglePaymentMethod = (method: PaymentMethodKey) => {
    if (!hasPaymentAccountForMethod(organizerAccounts, method)) return;

    const nextMethods = selectedPaymentMethods.includes(method)
      ? selectedPaymentMethods.filter((selectedMethod) => {
          return selectedMethod !== method || selectedPaymentMethods.length === 1;
        })
      : [...selectedPaymentMethods, method];

    setValue("allowedPaymentMethods", nextMethods, {
      shouldValidate: true,
      shouldDirty: true,
    });
    setValue(
      "paymentDetails",
      buildOrganizerPaymentDetails(nextMethods, organizerAccounts),
      { shouldValidate: true, shouldDirty: true },
    );
  };

  const steps = [
    { step: 1, title: "Basics & Capacity" },
    { step: 2, title: "Schedule & Sequence" },
    { step: 3, title: "Rules & Payment" },
  ];

  const handleStepClick = async (targetStep: 1 | 2 | 3) => {
    if (targetStep <= currentStep) {
      setCurrentStep(targetStep);
      return;
    }

    if (currentStep === 1) {
      const isValid = props.trigger
        ? await props.trigger(["name", "contributionAmount", "maxMembers"])
        : true;
      if (!isValid) {
        toast.error("Please fill in all required fields on Step 1.");
        return;
      }
      if (targetStep === 3) {
        const isStep2Valid = props.trigger
          ? await props.trigger(["billingCycle", "payoutSequence"])
          : true;
        if (!isStep2Valid) {
          toast.error("Please configure your schedule on Step 2 first.");
          setCurrentStep(2);
          return;
        }
      }
    } else if (currentStep === 2 && targetStep === 3) {
      const isValid = props.trigger
        ? await props.trigger(["billingCycle", "payoutSequence"])
        : true;
      if (!isValid) {
        toast.error("Please configure your schedule before proceeding.");
        return;
      }
    }

    setCurrentStep(targetStep);
  };

  const handleContinue = async () => {
    if (currentStep === 1) {
      const isValid = props.trigger
        ? await props.trigger(["name", "contributionAmount", "maxMembers"])
        : true;
      if (!isValid) {
        toast.error("Please fill in all required fields on Step 1.");
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const isValid = props.trigger
        ? await props.trigger(["billingCycle", "payoutSequence"])
        : true;
      if (!isValid) {
        toast.error("Please configure your schedule before proceeding.");
        return;
      }
      setCurrentStep(3);
    }
  };

  return (
    <div className="flex min-w-0 flex-col justify-between space-y-6 rounded-sm border border-neutral-border bg-card p-5 sm:p-7 xl:col-span-7">
      <form onSubmit={handleSubmit} className="space-y-6">
        <header className="space-y-4 border-b border-neutral-border pb-5">
          <div className="space-y-1.5">
            <h1 className="siklo-display text-balance text-2xl text-foreground sm:text-3xl">
              Create Cycle Group
            </h1>
            <p className="text-pretty text-xs leading-relaxed text-neutral-subtext sm:text-sm">
              {currentStep === 1 && "Define name, contribution amount, and member count."}
              {currentStep === 2 && "Set contribution schedule and payout order."}
              {currentStep === 3 && "Choose organizer role and payment channels."}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-sm bg-surface-sunken p-1">
            {steps.map((s) => {
              const isActive = currentStep === s.step;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => handleStepClick(s.step as 1 | 2 | 3)}
                  className={`relative flex cursor-pointer items-center gap-2 rounded-sm px-2.5 py-2 text-left transition-colors duration-150 ${
                    isActive
                      ? "text-foreground"
                      : currentStep > s.step
                      ? "text-foreground hover:bg-card/60"
                      : "text-neutral-subtext hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <MotionTabIndicator
                      layoutId="create-group-step-pill"
                      className="pointer-events-none absolute inset-0 rounded-sm border border-neutral-border bg-card"
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold siklo-tabular transition-colors duration-150 ${
                      isActive
                        ? "bg-brand-accent text-brand-accent-foreground"
                        : currentStep > s.step
                        ? "bg-success-bg text-success"
                        : "bg-neutral-border/70 text-neutral-subtext"
                    }`}
                  >
                    {currentStep > s.step ? <Check className="h-3 w-3 stroke-[2.5]" /> : s.step}
                  </span>
                  <span className="relative z-10 hidden truncate text-xs font-semibold sm:inline">
                    {s.title}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        <div className="min-h-[320px]">
          <MotionPanelSwap panelKey={currentStep}>
            {currentStep === 1 && (
              <div className="space-y-4">
                <CreateGroupBasicsFields
                  register={register}
                  setValue={setValue}
                  errors={errors}
                  isPending={isPending}
                />
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <CreateGroupScheduleFields
                  register={register}
                  errors={errors}
                  selectedPayoutSequence={selectedPayoutSequence}
                  selectedBillingCycle={selectedBillingCycle}
                  isPending={isPending}
                  onSelectPayoutSequence={handlePayoutSequenceSelect}
                  onSelectBillingCycle={handleBillingCycleSelect}
                />
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-5">
                <OrganizerParticipationSelector
                  control={control}
                  isPending={isPending}
                  register={register}
                  setValue={setValue}
                  errors={errors}
                />
                <GroupPaymentMethodSelector
                  selectedMethods={selectedPaymentMethods}
                  organizerAccounts={organizerAccounts}
                  isPending={isPending}
                  onToggleMethod={handleTogglePaymentMethod}
                />
              </div>
            )}
          </MotionPanelSwap>
        </div>

        <div className="flex items-center justify-between border-t border-neutral-border pt-5">
          {currentStep > 1 ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3)}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-sm border border-neutral-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-neutral-border-strong hover:bg-surface-sunken/60"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 3 ? (
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-sm bg-brand-accent px-6 text-xs font-bold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover active:scale-98"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <CreateGroupSubmitButton isPending={isPending} />
          )}
        </div>
      </form>
    </div>
  );
}
