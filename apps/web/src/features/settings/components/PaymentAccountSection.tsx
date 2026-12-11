import { toast } from "sonner";
import { FormInput as Input } from "@/shared/components/inputs";
import { CopyMicroButton } from "@/shared/components/delight";
import type { PaymentAccountSectionProps } from "../types/payment-settings.types";

export default function PaymentAccountSection({
  config,
  values,
  hasSavedValue,
  isEditing,
  onChange,
  onToggleEditing,
}: PaymentAccountSectionProps) {
  const SectionIcon = config.icon;
  const copyField =
    config.fields.find((field) => /\d/.test(values[field.name] ?? "")) ??
    config.fields.find((field) => Boolean(values[field.name]?.trim()));
  const copyableValue = copyField ? values[copyField.name]?.trim() : "";

  return (
    <section
      className={`space-y-4 rounded-sm border p-5 transition-colors ${
        isEditing
          ? "border-brand-accent/55 bg-brand-accent-soft/25"
          : "border-neutral-border bg-surface-sunken/60"
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-border pb-3">
        <div className="flex items-center gap-2">
          <SectionIcon className="h-4 w-4 text-brand-accent shrink-0" />
          <h4 className="text-sm font-bold text-foreground">{config.title}</h4>
          {hasSavedValue && !isEditing && (
            <span className="rounded-sm bg-success-bg/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-success">
              Saved
            </span>
          )}
        </div>
        {hasSavedValue && (
          <div className="flex items-center gap-1.5">
            {!isEditing && copyableValue && (
              <CopyMicroButton
                value={copyableValue}
                onCopied={() => toast.success(`${config.title} account copied`)}
                variant="subtle"
                size="xs"
                liveAnnouncement={`${config.title} account copied to clipboard`}
              />
            )}
            <button
              type="button"
              onClick={onToggleEditing}
              className="h-7 cursor-pointer rounded-sm border border-neutral-border bg-card px-3 text-xs font-semibold text-neutral-subtext transition-[border-color,color,transform] duration-150 hover:border-brand-accent hover:text-brand-accent active:scale-[0.97]"
            >
              {isEditing ? "Cancel" : "Edit"}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {config.fields.map((field) => {
          const FieldIcon = field.icon;

          return (
            <Input
              key={field.name}
              id={field.name}
              labelText={field.label}
              type="text"
              inputMode={field.inputMode}
              maxLength={field.maxLength}
              disabled={hasSavedValue && !isEditing}
              value={values[field.name] || ""}
              onChange={(event) => onChange(field.name, event.target.value)}
              placeholder={field.placeholder}
              icon={<FieldIcon className="h-4 w-4 text-brand-accent" />}
            />
          );
        })}
      </div>
    </section>
  );
}
