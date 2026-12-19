import {
  AlertTriangle,
  AlignLeft,
  Clock,
  FileText,
  PhilippinePeso,
  RefreshCw,
  Users,
} from "lucide-react";
import { Input } from "@/shared/components/inputs";
import type { CreateGroupDTO } from "@siklo/shared-schemas";
import type { CreateGroupBasicsFieldsProps } from "../../types/create-group-field.types";
import getBoundedInteger from "../../utils/getBoundedInteger";

export default function CreateGroupBasicsFields({
  register,
  setValue,
  errors,
  isPending,
}: CreateGroupBasicsFieldsProps) {
  return (
    <div className="space-y-4">
      <Input
        label="name"
        labelText="Group Name"
        placeholder="e.g. Office Savings Pool"
        disabled={isPending}
        {...register("name")}
        errors={errors}
        icon={<FileText className="h-4 w-4 text-neutral-subtext" />}
      />

      <Input
        label="description"
        labelText="Group Description"
        placeholder="e.g. Monthly savings circle for team members"
        disabled={isPending}
        {...register("description")}
        errors={errors}
        icon={<AlignLeft className="h-4 w-4 text-neutral-subtext" />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input
          label="contributionAmount"
          labelText="Contribution Amount"
          type="text"
          inputMode="numeric"
          disabled={isPending}
          {...register("contributionAmount", {
            setValueAs: (value) =>
              getBoundedInteger(String(value ?? ""), 0, 10000),
          })}
          onChange={(event) => {
            const value = getBoundedInteger(event.target.value, 0, 10000);
            event.target.value = value === undefined ? "" : String(value);
            setValue(
              "contributionAmount",
              value as CreateGroupDTO["contributionAmount"],
              { shouldValidate: true },
            );
          }}
          errors={errors}
          icon={<PhilippinePeso className="h-4 w-4 text-neutral-subtext" />}
        />

        <div className="flex flex-wrap items-center gap-1.5 sm:col-span-3">
          <span className="text-[11px] font-semibold text-neutral-subtext">
            Quick Amounts:
          </span>
          {[500, 1000, 2000, 5000].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={isPending}
              onClick={() =>
                setValue("contributionAmount", preset, { shouldValidate: true })
              }
              className="cursor-pointer rounded-sm border border-neutral-border bg-surface-sunken/70 px-2.5 py-1 text-xs font-semibold text-foreground siklo-tabular transition-colors hover:border-brand-accent hover:bg-brand-accent-soft hover:text-brand-accent"
            >
              ₱{preset.toLocaleString()}
            </button>
          ))}
        </div>

        <Input
          label="maxMembers"
          labelText="Member Capacity"
          type="text"
          inputMode="numeric"
          disabled={isPending}
          {...register("maxMembers", {
            setValueAs: (value) =>
              getBoundedInteger(String(value ?? ""), 0, 50),
          })}
          onChange={(event) => {
            const value = getBoundedInteger(event.target.value, 0, 50);
            event.target.value = value === undefined ? "" : String(value);
            setValue("maxMembers", value as CreateGroupDTO["maxMembers"], {
              shouldValidate: true,
            });
          }}
          errors={errors}
          icon={<Users className="h-4 w-4 text-neutral-subtext" />}
        />

        <Input
          label="cycleDuration"
          labelText="Rotation Cycles"
          type="text"
          inputMode="numeric"
          disabled={isPending}
          {...register("cycleDuration", {
            setValueAs: (value) => getBoundedInteger(String(value ?? ""), 1, 10),
          })}
          onChange={(event) => {
            const value = getBoundedInteger(event.target.value, 1, 10);
            event.target.value = value === undefined ? "" : String(value);
            setValue(
              "cycleDuration",
              value as CreateGroupDTO["cycleDuration"],
              { shouldValidate: true },
            );
          }}
          errors={errors}
          icon={<RefreshCw className="h-4 w-4 text-brand-accent" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="gracePeriodDays"
          labelText="Grace Period"
          type="text"
          inputMode="numeric"
          disabled={isPending}
          {...register("gracePeriodDays", {
            setValueAs: (value) =>
              getBoundedInteger(String(value ?? ""), 0, 7, 0) ?? 0,
          })}
          onChange={(event) => {
            const value = getBoundedInteger(event.target.value, 0, 7, 0) ?? 0;
            event.target.value = String(value);
            setValue("gracePeriodDays", value, { shouldValidate: true });
          }}
          errors={errors}
          icon={<Clock className="h-4 w-4 text-brand-accent" />}
        />

        <Input
          label="latePenaltyAmount"
          labelText="Daily Late Penalty"
          type="text"
          inputMode="numeric"
          disabled={isPending}
          {...register("latePenaltyAmount", {
            setValueAs: (value) =>
              getBoundedInteger(String(value ?? ""), 0, 10, 0) ?? 0,
          })}
          onChange={(event) => {
            const value = getBoundedInteger(event.target.value, 0, 10, 0) ?? 0;
            event.target.value = String(value);
            setValue("latePenaltyAmount", value, {
              shouldValidate: true,
            });
          }}
          errors={errors}
          icon={<AlertTriangle className="h-4 w-4 text-warning" />}
        />
      </div>
    </div>
  );
}
