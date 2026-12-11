import { Play } from "lucide-react";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";
import { SimulationConfig } from "../../types/simulator.types";
import {
  CONTRIBUTION_OPTIONS,
  MEMBER_COUNT_OPTIONS,
  SCHEME_OPTIONS,
} from "../../constants/simulator.constants";

interface SimulatorSetupProps {
  config: SimulationConfig;
  onChange: <K extends keyof SimulationConfig>(
    key: K,
    value: SimulationConfig[K]
  ) => void;
  onStart: () => void;
}

export default function SimulatorSetup({
  config,
  onChange,
  onStart,
}: SimulatorSetupProps) {
  const projectedPot = config.contributionAmount * config.membersCount;
  const selectedScheme =
    SCHEME_OPTIONS.find((option) => option.value === config.payoutScheme)
      ?.label ?? config.payoutScheme;

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      <div className="flex min-w-0 flex-col justify-between gap-7 lg:col-span-7">
        <div className="flex flex-col gap-3">
          <label className="siklo-label text-neutral-subtext">
            Contribution per Member
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CONTRIBUTION_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange("contributionAmount", option.value)}
                className={`siklo-tabular cursor-pointer rounded-sm border py-3 text-sm font-bold transition-colors duration-150 ${
                  config.contributionAmount === option.value
                    ? "border-surface-inverse bg-surface-inverse text-surface-inverse-foreground dark:border-brand-accent dark:bg-brand-accent dark:text-brand-accent-foreground"
                    : "border-neutral-border bg-background text-foreground hover:border-brand-accent/60"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="siklo-label text-neutral-subtext">
            Number of Members
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {MEMBER_COUNT_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => onChange("membersCount", count)}
                className={`siklo-tabular cursor-pointer rounded-sm border py-3 text-sm font-bold transition-colors duration-150 ${
                  config.membersCount === count
                    ? "border-surface-inverse bg-surface-inverse text-surface-inverse-foreground dark:border-brand-accent dark:bg-brand-accent dark:text-brand-accent-foreground"
                    : "border-neutral-border bg-background text-foreground hover:border-brand-accent/60"
                }`}
              >
                {count} Members
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="siklo-label text-neutral-subtext">
            Payout Turn Scheme
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {SCHEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange("payoutScheme", option.value)}
                className={`cursor-pointer rounded-sm border px-3 py-3 text-xs font-bold transition-colors duration-150 sm:text-sm ${
                  config.payoutScheme === option.value
                    ? "border-surface-inverse bg-surface-inverse text-surface-inverse-foreground dark:border-brand-accent dark:bg-brand-accent dark:text-brand-accent-foreground"
                    : "border-neutral-border bg-background text-foreground hover:border-brand-accent/60"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <OpticalSurface
        tone="anchor"
        spotlightSize={460}
        className="siklo-surface-anchor flex min-w-0 flex-col justify-between gap-6 rounded-sm p-6 shadow-elevated sm:p-8 lg:col-span-5"
      >
        <div className="flex flex-col gap-5">
          <span className="siklo-label text-teal-400">
            Projected Payout Pot
          </span>

          <div className="siklo-metric text-4xl text-surface-inverse-foreground sm:text-5xl">
            <OdometerNumber
              value={projectedPot}
              prefix="₱"
              prefixClassName="text-teal-400"
            />
          </div>

          <div className="divide-y divide-surface-inverse-border border-t border-surface-inverse-border text-sm">
            <div className="flex items-center justify-between py-3">
              <span className="text-surface-inverse-muted">Per-Member Share</span>
              <span className="siklo-tabular font-semibold text-surface-inverse-foreground">
                <OdometerNumber value={config.contributionAmount} prefix="₱" />
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-surface-inverse-muted">Full Cycle Length</span>
              <span className="siklo-tabular font-semibold text-surface-inverse-foreground">
                <OdometerNumber value={config.membersCount} suffix=" Rounds" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <span className="shrink-0 text-surface-inverse-muted">Turn Order</span>
              <span className="truncate text-right font-semibold text-teal-300">
                {selectedScheme}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-sm bg-brand-accent py-3.5 text-sm font-bold text-brand-accent-foreground transition-colors duration-150 hover:bg-brand-accent-hover active:scale-[0.98]"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>Initialize Paluwagan Simulation</span>
        </button>
      </OpticalSurface>
    </div>
  );
}
