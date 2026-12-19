import { useForm, useWatch, Resolver, SubmitHandler } from "react-hook-form";
import { useEffect, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createGroupSchema,
  getDefaultAllowedPaymentMethods,
  type CreateGroupDTO,
  type PaymentAccountDetailsDTO,
} from "@siklo/shared-schemas";
import useCreateGroup from "@/features/groups/hooks/useCreateGroup";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { calculateCycleDetails } from "@/features/groups/utils/groupCalculations";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import buildOrganizerPaymentDetails from "@/features/groups/utils/buildOrganizerPaymentDetails";
import { consumeCreateGroupDraft } from "@/features/groups/utils/groupDraftStorage";

export function useCreateGroupController() {
  const router = useRouter();
  const { mutateAsync: createGroup, isPending } = useCreateGroup();

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    control,
    trigger,
    formState: { errors },
  } = useForm<CreateGroupDTO>({
    resolver: zodResolver(
      createGroupSchema,
    ) as unknown as Resolver<CreateGroupDTO>,
    defaultValues: {
      name: "",
      description: "",
      contributionAmount: undefined as unknown as number,
      billingCycle: "DAILY",
      payoutSequence: "MANUAL",
      cycleDuration: 1,
      maxMembers: undefined as unknown as number,
      allowedPaymentMethods: ["CASH"],
      paymentDetails: "Cash on Hand",
      gracePeriodDays: 0,
      latePenaltyAmount: 0,
      isOrganizerParticipating: true,
      organizerFeeAmount: 0,
    },
  });

  const watchedValues = useWatch({ control });
  const watchAllFields: CreateGroupDTO = {
    name: watchedValues.name ?? "",
    description: watchedValues.description ?? "",
    contributionAmount:
      watchedValues.contributionAmount ?? (undefined as unknown as number),
    billingCycle: watchedValues.billingCycle ?? "DAILY",
    payoutSequence: watchedValues.payoutSequence ?? "MANUAL",
    cycleDuration: watchedValues.cycleDuration ?? 1,
    maxMembers: watchedValues.maxMembers ?? (undefined as unknown as number),
    allowedPaymentMethods: watchedValues.allowedPaymentMethods ?? ["CASH"],
    paymentDetails: watchedValues.paymentDetails ?? "Cash on Hand",
    gracePeriodDays: watchedValues.gracePeriodDays ?? 0,
    latePenaltyAmount: watchedValues.latePenaltyAmount ?? 0,
    isOrganizerParticipating: watchedValues.isOrganizerParticipating !== false,
    organizerFeeAmount: watchedValues.organizerFeeAmount ?? 0,
  };

  const { totalPayout, totalRounds, totalDays } = calculateCycleDetails(
    watchAllFields.contributionAmount,
    watchAllFields.maxMembers,
    watchAllFields.cycleDuration,
    watchAllFields.billingCycle,
  );

  const { data: user } = useGetCurrentName();
  const hasInitializedPaymentMethodsRef = useRef(false);
  const hasHydratedDraftRef = useRef(false);

  useEffect(() => {
    if (hasHydratedDraftRef.current) return;
    hasHydratedDraftRef.current = true;

    const draft = consumeCreateGroupDraft();
    if (!draft) return;

    if (draft.name !== undefined) setValue("name", draft.name);
    if (draft.description !== undefined) {
      setValue("description", draft.description);
    }
    if (draft.contributionAmount !== undefined) {
      setValue("contributionAmount", draft.contributionAmount);
    }
    if (draft.billingCycle !== undefined) {
      setValue("billingCycle", draft.billingCycle);
    }
    if (draft.payoutSequence !== undefined) {
      setValue("payoutSequence", draft.payoutSequence);
    }
    if (draft.cycleDuration !== undefined) {
      setValue("cycleDuration", draft.cycleDuration);
    }
    if (draft.maxMembers !== undefined) {
      setValue("maxMembers", draft.maxMembers);
    }
    if (draft.gracePeriodDays !== undefined) {
      setValue("gracePeriodDays", draft.gracePeriodDays);
    }
    if (draft.latePenaltyAmount !== undefined) {
      setValue("latePenaltyAmount", draft.latePenaltyAmount);
    }
    if (draft.isOrganizerParticipating !== undefined) {
      setValue("isOrganizerParticipating", draft.isOrganizerParticipating);
    }
    if (draft.organizerFeeAmount !== undefined) {
      setValue("organizerFeeAmount", draft.organizerFeeAmount);
    }
  }, [setValue]);

  useEffect(() => {
    if (!user || hasInitializedPaymentMethodsRef.current) return;

    hasInitializedPaymentMethodsRef.current = true;
    const organizerAccounts = user.paymentAccounts as
      | PaymentAccountDetailsDTO
      | undefined;
    const defaultMethods = getDefaultAllowedPaymentMethods(organizerAccounts);

    setValue("allowedPaymentMethods", defaultMethods);
    setValue(
      "paymentDetails",
      buildOrganizerPaymentDetails(defaultMethods, organizerAccounts),
    );
  }, [user, setValue]);

  const onSubmit = async (data: CreateGroupDTO) => {
    try {
      await createGroup(data);
      toast.success("Paluwagan group created successfully!");
      router.push("/group");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to create group"));
    }
  };

  const handleFormSubmit = async (e?: React.BaseSyntheticEvent) => {
    await handleSubmit(
      onSubmit as SubmitHandler<CreateGroupDTO>,
      (formErrors) => {
        const firstKey = Object.keys(formErrors)[0] as keyof typeof formErrors;
        const errorMsg =
          formErrors[firstKey]?.message ||
          "Please fill in all required fields before creating the group.";
        toast.error(errorMsg);
      },
    )(e);
  };

  return {
    register,
    errors,
    watch,
    control,
    trigger,
    watchAllFields,
    setValue,
    isPending,
    onSubmit: handleFormSubmit,
    totalPayout,
    totalRounds,
    totalDays,
  };
}
