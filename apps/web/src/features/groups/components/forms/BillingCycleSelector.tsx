import { BILLING_CYCLE_LABELS, type BillingCycle } from "@siklo/shared-schemas";

interface BillingCycleSelectorProps {
  selectedBillingCycle?: string;
  disabled?: boolean;
  cardVariant?: "background" | "card";
  onSelectBillingCycle: (cycle: BillingCycle) => void;
}

export default function BillingCycleSelector({
  selectedBillingCycle,
  disabled = false,
  cardVariant = "background",
  onSelectBillingCycle,
}: BillingCycleSelectorProps) {
  const inactiveSurface =
    cardVariant === "card" ? "bg-card" : "bg-background";

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-foreground">Billing Cycle</label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {Object.entries(BILLING_CYCLE_LABELS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            disabled={disabled}
            onClick={() => onSelectBillingCycle(key as BillingCycle)}
            className={`cursor-pointer rounded-sm border p-2.5 text-center text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              selectedBillingCycle === key
                ? "border-brand-accent bg-brand-accent text-brand-accent-foreground"
                : `border-neutral-border ${inactiveSurface} text-neutral-subtext hover:border-brand-accent/50 hover:text-foreground`
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
