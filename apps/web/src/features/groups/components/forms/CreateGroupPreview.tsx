import { BILLING_CYCLE_LABELS } from "@/features/groups/constants/billing-cycle.constants";
import { PAYOUT_SEQUENCE_LABELS } from "@/features/groups/constants/payout-sequence.constants";
import { Clock, AlertTriangle, Crown } from "lucide-react";
import { CreateGroupPreviewProps } from "@/features/groups/types/group.types";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";

export default function CreateGroupPreview({
  watchedFields,
  totalPayout,
  totalRounds,
  totalDays,
}: CreateGroupPreviewProps) {
  const allowedMethods = watchedFields.allowedPaymentMethods || ["E_WALLET", "BANK_TRANSFER", "CASH"];
  const graceDays = Number.isFinite(Number(watchedFields.gracePeriodDays))
    ? Number(watchedFields.gracePeriodDays)
    : 0;
  const penaltyRate = Number.isFinite(Number(watchedFields.latePenaltyAmount))
    ? Number(watchedFields.latePenaltyAmount)
    : 0;
  const organizerFee = Number.isFinite(Number(watchedFields.organizerFeeAmount))
    ? Number(watchedFields.organizerFeeAmount)
    : 0;
  const isParticipating = watchedFields.isOrganizerParticipating !== false;
  const contributionVal = Number.isFinite(Number(watchedFields.contributionAmount))
    ? Number(watchedFields.contributionAmount)
    : 0;
  const estimatedDailyPenalty = Math.round(
    contributionVal * (penaltyRate / 100)
  );
  const payoutDisplay = Number.isFinite(totalPayout) ? totalPayout : 0;
  const membersVal = Number.isFinite(Number(watchedFields.maxMembers))
    ? Number(watchedFields.maxMembers)
    : 0;
  const durationVal = Number.isFinite(Number(watchedFields.cycleDuration))
    ? Number(watchedFields.cycleDuration)
    : 1;

  return (
    <div className="flex min-w-0 flex-col gap-4 self-start xl:sticky xl:top-6 xl:col-span-5">
      <div className="overflow-hidden rounded-sm border border-neutral-border bg-card">
        <OpticalSurface
          tone="anchor"
          borderHighlight={false}
          spotlightSize={420}
          className="siklo-surface-anchor p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-sm border border-surface-inverse-border bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-bold text-surface-inverse-foreground">
              Live Preview
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm border border-surface-inverse-border bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-brand-gold">
              <Crown className="h-3 w-3" />
              <span>{isParticipating ? "Participating Saver" : "Manager Only"}</span>
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="siklo-display truncate text-lg text-surface-inverse-foreground sm:text-xl">
              {watchedFields.name || "Untitled Group"}
            </h2>
            {watchedFields.description && (
              <p className="text-pretty line-clamp-2 text-xs leading-relaxed tracking-[0.005em] text-surface-inverse-muted">
                {watchedFields.description}
              </p>
            )}
          </div>

          <div className="mt-5 border-t border-surface-inverse-border pt-4">
            <span className="block text-xs font-semibold tracking-[0.02em] text-surface-inverse-muted">
              Payout Per Round
            </span>
            <p className="siklo-metric mt-1.5 overflow-hidden text-3xl text-surface-inverse-foreground sm:text-4xl">
              <OdometerNumber
                value={payoutDisplay}
                prefix="₱"
                prefixClassName="text-teal-400"
              />
            </p>
            <span className="mt-2 block text-xs font-medium tracking-[0.005em] text-surface-inverse-muted siklo-tabular">
              ₱{contributionVal.toLocaleString()} × {membersVal} members /{" "}
              {(BILLING_CYCLE_LABELS[watchedFields.billingCycle] || "Daily").toLowerCase()}
              {durationVal > 1 ? ` / ${durationVal} cycles` : ""}
            </span>
          </div>
        </OpticalSurface>

        <div className="space-y-3 p-5">
          {(graceDays > 0 ||
            penaltyRate > 0 ||
            (!isParticipating && organizerFee > 0)) && (
            <div className="flex flex-wrap gap-2 pb-1 text-xs">
              {graceDays > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-sm bg-surface-sunken px-2.5 py-1 text-foreground">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
                  <span>
                    Grace: <strong className="siklo-tabular">{graceDays}d</strong>
                  </span>
                </div>
              )}
              {penaltyRate > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-sm bg-warning-bg px-2.5 py-1 text-warning">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Penalty:{" "}
                    <strong className="siklo-tabular">
                      {penaltyRate}% (₱{estimatedDailyPenalty}/d)
                    </strong>
                  </span>
                </div>
              )}
              {!isParticipating && organizerFee > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-sm bg-warning-bg px-2.5 py-1 text-warning">
                  <Crown className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Organizer Fee:{" "}
                    <strong className="siklo-tabular">
                      ₱{organizerFee.toLocaleString()}
                    </strong>
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="divide-y divide-neutral-border/70 text-xs">
            <div className="flex items-center justify-between py-2.5 first:pt-0">
              <span className="text-neutral-subtext">Payout Sequence</span>
              <span className="font-semibold text-foreground">
                {PAYOUT_SEQUENCE_LABELS[watchedFields.payoutSequence] || "Randomized"}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-neutral-subtext">Total Rounds</span>
              <span className="font-semibold text-foreground siklo-tabular">
                <OdometerNumber value={totalRounds} />
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-neutral-subtext">Est. Duration</span>
              <span className="font-semibold text-foreground siklo-tabular">
                <OdometerNumber value={totalDays} suffix=" day(s)" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
              <span className="shrink-0 text-neutral-subtext">
                Allowed Channels
              </span>
              <span className="text-right font-semibold text-foreground">
                {allowedMethods
                  .map((m) =>
                    m === "E_WALLET"
                      ? "E-Wallet"
                      : m === "BANK_TRANSFER"
                      ? "Bank"
                      : "Cash on Hand"
                  )
                  .join(", ")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
