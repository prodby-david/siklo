"use client";

import CreateGroupFormFields from "../components/forms/CreateGroupFormFields";
import CreateGroupPreview from "../components/forms/CreateGroupPreview";
import { useCreateGroupController } from "../hooks/useCreateGroupController";

export default function CreateGroupUI() {
  const {
    register,
    errors,
    watch,
    control,
    trigger,
    watchAllFields,
    setValue,
    isPending,
    onSubmit,
    totalPayout,
    totalRounds,
    totalDays,
  } = useCreateGroupController();

  return (
    <main className="min-h-screen flex-1 bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-6 xl:grid-cols-12 xl:gap-8">
        <CreateGroupFormFields
          register={register}
          errors={errors}
          watch={watch}
          control={control}
          trigger={trigger}
          selectedBillingCycle={watchAllFields.billingCycle}
          payoutSequence={watchAllFields.payoutSequence || "RANDOM"}
          setValue={setValue}
          isPending={isPending}
          onSubmit={onSubmit}
        />
        <CreateGroupPreview
          watchedFields={watchAllFields}
          totalPayout={totalPayout}
          totalRounds={totalRounds}
          totalDays={totalDays}
        />
      </div>
    </main>
  );
}
