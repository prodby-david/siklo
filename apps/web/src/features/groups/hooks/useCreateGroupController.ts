import { useForm, useWatch, Resolver, SubmitHandler } from "react-hook-form";
import { useEffect, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import type { PaymentAccountDetailsDTO } from "@siklo/shared-schemas";
import {
  createGroupSchema,
  type CreateGroupInput,
  type CreateGroupData,
} from "@/features/groups/validator/create-group.validator";
import useCreateGroup from "@/features/groups/hooks/useCreateGroup";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import axios from "axios";
import { calculateCycleDetails } from "@/features/groups/utils/groupCalculations";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { getDefaultAllowedPaymentMethods } from "@/shared/utils/hasUsablePaymentAccount";
import buildOrganizerPaymentDetails from "@/features/groups/utils/buildOrganizerPaymentDetails";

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
  } = useForm<CreateGroupInput>({
    resolver: zodResolver(createGroupSchema) as unknown as Resolver<CreateGroupInput>,
    defaultValues: {
      name: "",
      description: "",
      contributionAmount: undefined as unknown as number,
      billingCycle: "DAILY",
      payoutSequence: "MANUAL",
      cycleDuration: 1,
      totalPayout: 0,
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
  const watchAllFields: CreateGroupInput = {
    name: watchedValues.name ?? "",
    description: watchedValues.description ?? "",
    contributionAmount:
      watchedValues.contributionAmount ?? (undefined as unknown as number),
    billingCycle: watchedValues.billingCycle ?? "DAILY",
    payoutSequence: watchedValues.payoutSequence ?? "MANUAL",
    cycleDuration: watchedValues.cycleDuration ?? 1,
    totalPayout: watchedValues.totalPayout ?? 0,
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

  useEffect(() => {
    setValue("totalPayout", totalPayout);
  }, [totalPayout, setValue]);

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

  const onSubmit = async (data: CreateGroupInput) => {
    try {
      await createGroup(data as CreateGroupData);
      toast.success("Paluwagan group created successfully!");
      router.push("/group");
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message
        : err instanceof Error
        ? err.message
        : "Failed to create group";
      toast.error(message);
    }
  };

  const handleFormSubmit = async (e?: React.BaseSyntheticEvent) => {
    await handleSubmit(
      onSubmit as SubmitHandler<CreateGroupInput>,
      (formErrors) => {
        const firstKey = Object.keys(formErrors)[0] as keyof typeof formErrors;
        const errorMsg =
          formErrors[firstKey]?.message ||
          "Please fill in all required fields before creating the group.";
        toast.error(errorMsg);
      }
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
