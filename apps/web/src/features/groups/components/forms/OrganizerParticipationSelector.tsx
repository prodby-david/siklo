"use client";

import { useWatch } from "react-hook-form";
import { MotionCollapse } from "@/shared/motion";
import type { OrganizerParticipationSelectorProps } from "../../types/create-group-field.types";
import OrganizerParticipationOption from "./OrganizerParticipationOption";
import OrganizerFeeField from "./OrganizerFeeField";

export default function OrganizerParticipationSelector({
  control,
  isPending,
  register,
  setValue,
  errors,
}: OrganizerParticipationSelectorProps) {
  const isOrganizerParticipating = useWatch({
    control,
    name: "isOrganizerParticipating",
    defaultValue: true,
  });
  const isParticipating = isOrganizerParticipating !== false;
  const selectParticipation = (value: boolean) => {
    setValue("isOrganizerParticipating", value, {
      shouldValidate: true,
      shouldDirty: true,
    });
    if (value) {
      setValue("organizerFeeAmount", 0, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  return (
    <div className="space-y-2">
      <div className="space-y-0.5">
        <label className="block text-xs font-bold text-foreground">
          Organizer Role
        </label>
        <p className="text-[11px] text-neutral-subtext">
          Join the savings rotation or manage the circle without taking a slot.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <OrganizerParticipationOption
          title="Participating Saver"
          description="Save, contribute, & receive a payout turn in rotation"
          isSelected={isParticipating}
          isPending={isPending}
          onSelect={() => selectParticipation(true)}
        />
        <OrganizerParticipationOption
          title="Manager Only"
          description="Manage proofs & disbursements without saving"
          isSelected={!isParticipating}
          isPending={isPending}
          onSelect={() => selectParticipation(false)}
        />
      </div>

      <MotionCollapse isOpen={!isParticipating}>
        <OrganizerFeeField
          register={register}
          setValue={setValue}
          errors={errors}
          isPending={isPending}
        />
      </MotionCollapse>

      <input type="hidden" {...register("isOrganizerParticipating")} />
    </div>
  );
}
